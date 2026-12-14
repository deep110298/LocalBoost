import { NextResponse, type NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";

const HEX = /^#[0-9a-fA-F]{6}$/;

// PATCH /api/demo/<id>?t=<token> — save the owner's tweaks and estimate inputs.
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const token = req.nextUrl.searchParams.get("t") ?? "";
  const b = await req.json().catch(() => ({}));
  const p: Record<string, unknown> = {};
  if (typeof b.reward === "string") p.reward = b.reward.slice(0, 60);
  if (Number.isInteger(b.stamps_required) && b.stamps_required >= 3 && b.stamps_required <= 20) p.stamps_required = b.stamps_required;
  for (const k of ["bg_color", "fg_color", "accent_color"]) if (HEX.test(String(b[k] ?? ""))) p[k] = b[k];
  if (Number.isFinite(b.customers_per_day) && b.customers_per_day >= 1 && b.customers_per_day <= 5000) p.customers_per_day = Math.round(b.customers_per_day);
  if (Number.isFinite(b.avg_ticket) && b.avg_ticket > 0 && b.avg_ticket < 10000) p.avg_ticket = b.avg_ticket;
  if (b.estimate && typeof b.estimate === "object") p.estimate = b.estimate;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data, error } = await publicSupabase().rpc("lb_update_demo", { p_id: id, p_token: token, p });
  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
