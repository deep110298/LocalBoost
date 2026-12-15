import { NextResponse } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";
import { PALETTES, styleForShop } from "@/lib/demo-style";

export const runtime = "nodejs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/demo — owner's contact + their shop → a demo card. Returns the
// demo's id and secret token for its page.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const owner_name = String(b.owner_name ?? "").trim();
  const email = String(b.email ?? "").trim();
  const phone = String(b.phone ?? "").trim();
  const shop_name = String(b.shop_name ?? "").trim();
  if (!owner_name) return NextResponse.json({ error: "Add your name." }, { status: 400 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Add a 10-digit phone number." }, { status: 400 });
  if (!shop_name) return NextResponse.json({ error: "Pick your shop, or type its name." }, { status: 400 });

  const num = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  const place = {
    place_id: b.place_id ? String(b.place_id).slice(0, 300) : null,
    address: b.address ? String(b.address).slice(0, 300) : null,
    category: b.category ? String(b.category).slice(0, 80) : null,
    type: b.type ? String(b.type).slice(0, 80) : null,
    rating: num(b.rating),
    review_count: num(b.review_count),
    lat: num(b.lat),
    lng: num(b.lng),
    photo_name: typeof b.photo_name === "string" && /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(b.photo_name) ? b.photo_name : null,
  };

  const style = await styleForShop({ shop_name, ...place });
  const palette = PALETTES[style.palette];

  const { data, error } = await publicSupabase().rpc("lb_create_demo", {
    p: {
      owner_name,
      email,
      phone,
      shop_name,
      ...place,
      reward: style.reward,
      stamps_required: style.stamps_required,
      bg_color: palette.bg_color,
      fg_color: palette.fg_color,
      accent_color: palette.accent_color,
      summary: style.summary,
    },
  });
  if (error) {
    const msg = error.message.includes("too_many")
      ? "You've made a few demos today. Open the link from one you made, or try again tomorrow."
      : "Couldn't build your demo. Please try again.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  return NextResponse.json(data);
}
