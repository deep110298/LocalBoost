import { NextResponse, type NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";
import { appleConfigured, buildApplePass } from "@/lib/apple-pass";
import type { DemoLead } from "@/lib/demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/demo/<id>/pass?t=<token> — the owner's own shop card, as a real
// (non-updating) Apple Wallet pass with one stamp on it.
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const token = req.nextUrl.searchParams.get("t") ?? "";
  if (!appleConfigured()) return new NextResponse("Apple Wallet isn't set up yet", { status: 503 });
  const supabase = publicSupabase();
  const { data } = await supabase.rpc("lb_get_demo", { p_id: id, p_token: token });
  if (!data) return new NextResponse("Demo not found", { status: 404 });
  const d = data as DemoLead;
  const file = buildApplePass(
    {
      id: d.id,
      auth_token: "",
      customer_name: d.owner_name.split(" ")[0],
      stamps: 1,
      rewards_redeemed: 0,
      updated_at: new Date().toISOString(),
      business_name: d.shop_name,
      slug: "",
      google_review_url: null,
      stamps_required: d.stamps_required,
      reward: d.reward,
      offer: null,
      bg_color: d.bg_color,
      fg_color: d.fg_color,
      accent_color: d.accent_color,
    },
    { demo: true }
  );
  await supabase.rpc("lb_update_demo", { p_id: id, p_token: token, p: { added_to_wallet: true } });
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Content-Disposition": `attachment; filename="demo.pkpass"`,
      "Cache-Control": "no-store",
    },
  });
}
