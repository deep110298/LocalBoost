import { NextResponse, type NextRequest } from "next/server";
import { placesConfigured, searchPlaces } from "@/lib/places";

// GET /api/places/search?q=chai&lat=..&lng=..
export async function GET(req: NextRequest) {
  if (!placesConfigured()) return NextResponse.json({ configured: false, results: [] });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ configured: true, results: [] });
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lng = Number(req.nextUrl.searchParams.get("lng"));
  const hasLoc = req.nextUrl.searchParams.has("lat") && req.nextUrl.searchParams.has("lng");
  const results = await searchPlaces(q, hasLoc ? lat : undefined, hasLoc ? lng : undefined);
  return NextResponse.json({ configured: true, results });
}
