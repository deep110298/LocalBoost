import "server-only";

// Google Places API (New). Env: GOOGLE_MAPS_API_KEY (Places API (New) enabled).
export function placesConfigured() {
  return Boolean(process.env.GOOGLE_MAPS_API_KEY);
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
  const body: Record<string, unknown> = { textQuery: query, maxResultCount: 6, regionCode: "US" };
  if (lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng)) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 15000 } };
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
    return [];
  }
  const data = (await res.json()) as { places?: RawPlace[] };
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
