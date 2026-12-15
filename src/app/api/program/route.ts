import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { pushPassUpdates } from "@/lib/apple-pass";

export const runtime = "nodejs";

const HEX = /^#[0-9a-fA-F]{6}$/;

// POST /api/program — save the card design / reward / offer, then refresh
// every card in customers' Wallets. A new offer shows on their lock screen.
export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  const { data: business } = await supabase
    .from("businesses").select("id").eq("user_id", user.id)
    .order("created_at", { ascending: true }).limit(1).single();
  if (!business) return NextResponse.json({ error: "No business" }, { status: 404 });

  const name = String(b.name ?? "").trim().slice(0, 40);
  const review = String(b.google_review_url ?? "").trim();
  if (review && !/^https:\/\//.test(review)) {
    return NextResponse.json({ error: "Review link must start with https://" }, { status: 400 });
  }
  const stamps = Math.round(Number(b.stamps_required));
  if (!(stamps >= 3 && stamps <= 20)) {
    return NextResponse.json({ error: "Stamps needed must be 3 to 20." }, { status: 400 });
  }
  for (const k of ["bg_color", "fg_color", "accent_color"]) {
    if (!HEX.test(String(b[k]))) return NextResponse.json({ error: "Pick valid colors." }, { status: 400 });
  }
  const reward = String(b.reward ?? "").trim().slice(0, 60);
  if (!reward) return NextResponse.json({ error: "Say what the reward is." }, { status: 400 });
  const offer = String(b.offer ?? "").trim().slice(0, 120) || null;

  const { error: e1 } = await supabase
    .from("businesses")
    .update({ name: name || "My business", google_review_url: review || null })
    .eq("id", business.id);
  const { data: prev } = await supabase
    .from("loyalty_programs").select("offer").eq("business_id", business.id).single();
  const { error: e2 } = await supabase.from("loyalty_programs").upsert({
    business_id: business.id,
    stamps_required: stamps,
    reward,
    bg_color: b.bg_color,
    fg_color: b.fg_color,
    accent_color: b.accent_color,
    ask_name: Boolean(b.ask_name),
    offer,
    ...(offer !== (prev?.offer ?? null) ? { offer_updated_at: new Date().toISOString() } : {}),
    updated_at: new Date().toISOString(),
  });
  if (e1 || e2) return NextResponse.json({ error: (e1 ?? e2)!.message }, { status: 500 });

  const { data: tokens } = await supabase.rpc("lb_touch_all_passes", { p_business_id: business.id });
  const pushed = await pushPassUpdates((tokens as string[]) ?? []);
  return NextResponse.json({ ok: true, pushed });
}
