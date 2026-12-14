import { NextResponse, type NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";
import { appleConfigured, buildApplePass } from "@/lib/apple-pass";
import type { PassBundle } from "@/lib/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/wallet/apple/pass/<id>?t=<token> — download an existing card
// again (new phone, deleted card). Linked from the web card page.
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const token = req.nextUrl.searchParams.get("t") ?? "";
  if (!appleConfigured()) return new NextResponse("Apple Wallet is not set up yet", { status: 503 });
  const { data: bundle } = await publicSupabase().rpc("lb_pass_bundle", { p_pass_id: id, p_token: token });
  if (!bundle) return new NextResponse("Card not found", { status: 404 });
  const file = buildApplePass(bundle as PassBundle);
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Content-Disposition": `attachment; filename="card.pkpass"`,
      "Cache-Control": "no-store",
    },
  });
}
