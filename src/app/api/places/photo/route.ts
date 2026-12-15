import { NextResponse, type NextRequest } from "next/server";
import { placesConfigured } from "@/lib/places";

// GET /api/places/photo?name=places/<id>/photos/<ref> — proxies one Google
// place photo so the API key never reaches the browser.
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name") ?? "";
  if (!placesConfigured() || !/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(name)) {
    return new NextResponse(null, { status: 404 });
  }
  const url = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=800&key=${process.env.GOOGLE_MAPS_API_KEY}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok || !res.body) return new NextResponse(null, { status: 404 });
  return new NextResponse(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
