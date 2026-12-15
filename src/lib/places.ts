import "server-only";

// Google Places API (New). Env: GOOGLE_MAPS_API_KEY (Places API (New) enabled).
export function placesConfigured() {
  return true; // OpenStreetMap fallback works even without a Google key
}

export interface PlaceResult {
  place_id: string;
  name: string;
  address: string | null;
  category: string | null;
  type: string | null;
  rating: number | null;
  review_count: number | null;
  lat: number | null;
  lng: number | null;
  photo_name: string | null;
}

interface RawPlace {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  primaryType?: string;
  primaryTypeDisplayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  location?: { latitude?: number; longitude?: number };
  photos?: { name?: string }[];
}

export async function searchPlaces(query: string, lat?: number, lng?: number): Promise<PlaceResult[]> {
    if (!process.env.GOOGLE_MAPS_API_KEY) return searchOpenStreetMap(query, lat, lng);
  const body: Record<string, unknown> = { textQuery: query, maxResultCount: 6, regionCode: "US" };
  if (lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng)) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 15000 } };
  } else {
    body.locationBias = { circle: { center: { latitude: 40.49, longitude: -74.45 }, radius: 50000 } };
  }
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY!,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.shortFormattedAddress,places.formattedAddress,places.primaryType,places.primaryTypeDisplayName,places.rating,places.userRatingCount,places.location,places.photos",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[places] search failed", res.status, await res.text().catch(() => ""));
    return searchOpenStreetMap(query, lat, lng);
  }
  const data = (await res.json()) as { places?: RawPlace[] };
  if (!data.places?.length) return searchOpenStreetMap(query, lat, lng);
  return (data.places ?? []).map((p) => ({
    place_id: p.id,
    name: p.displayName?.text ?? "",
    address: p.shortFormattedAddress ?? p.formattedAddress ?? null,
    category: p.primaryTypeDisplayName?.text ?? null,
    type: p.primaryType ?? null,
    rating: p.rating ?? null,
    review_count: p.userRatingCount ?? null,
    lat: p.location?.latitude ?? null,
    lng: p.location?.longitude ?? null,
    photo_name: p.photos?.[0]?.name ?? null,
  }));
}


// Free fallback so the demo dropdown always works, even before Google
// Maps billing is verified. Data © OpenStreetMap contributors.
interface OsmPlace {
  place_id: number;
  name?: string;
  display_name?: string;
  type?: string;
  category?: string;
  lat?: string;
  lon?: string;
  address?: Record<string, string>;
}

async function searchOpenStreetMap(query: string, lat?: number, lng?: number): Promise<PlaceResult[]> {
  const params = new URLSearchParams({ q: query, format: "jsonv2", limit: "6", countrycodes: "us", addressdetails: "1" });
  const cLat = lat != null && Number.isFinite(lat) ? lat : 40.49;
  const cLng = lng != null && Number.isFinite(lng) ? lng : -74.45;
  params.set("viewbox", `${cLng - 0.9},${cLat + 0.7},${cLng + 0.9},${cLat - 0.7}`);
  params.set("bounded", "1");
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { "User-Agent": "LocalBoost/1.0 (hello@localboost.site)" },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as OsmPlace[];
    if (!data.length && params.get("bounded") === "1") {
      params.set("bounded", "0");
      const retry = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: { "User-Agent": "LocalBoost/1.0 (hello@localboost.site)" }, cache: "no-store" });
      if (retry.ok) return ((await retry.json()) as OsmPlace[]).filter((p) => p.name).map((p) => ({ place_id: `osm-${p.place_id}`, name: p.name ?? "", address: p.display_name ?? null, category: p.type ? p.type.replace(/_/g, " ") : null, type: p.type ?? null, rating: null, review_count: null, lat: p.lat ? Number(p.lat) : null, lng: p.lon ? Number(p.lon) : null, photo_name: null }));
    }
      return data.filter((p) => p.name).map((p) => {
      const a = p.address ?? {};
      const city = a.city ?? a.town ?? a.village ?? a.hamlet ?? "";
      const street = [a.house_number, a.road].filter(Boolean).join(" ");
      const address = [street, city, a.state].filter(Boolean).join(", ") || p.display_name || null;
      return {
        place_id: `osm-${p.place_id}`,
        name: p.name ?? "",
        address,
        category: p.type ? p.type.replace(/_/g, " ") : null,
        type: p.type ?? null,
        rating: null,
        review_count: null,
        lat: p.lat ? Number(p.lat) : null,
        lng: p.lon ? Number(p.lon) : null,
        photo_name: null,
      };
    });
  } catch (e) {
    console.error("[places] osm fallback failed", e);
    return [];
  }
}
