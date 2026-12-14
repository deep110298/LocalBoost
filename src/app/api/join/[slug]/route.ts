import { NextResponse, type NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";
import { appleConfigured, buildApplePass } from "@/lib/apple-pass";
import { platformOf, type PassBundle } from "@/lib/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/join/<slug>?name=Priya
// The join page's form submits here as a normal navigation (not fetch), so
// on iPhone the signed .pkpass response opens the "Add to Apple Wallet"
// sheet straight away. Everyone else, and iPhones before Apple certificates
// are set, lands on the web card instead.
export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const name = (req.nextUrl.searchParams.get("name") ?? "").slice(0, 40);
  const platform = platformOf(req.headers.get("user-agent"));
  const supabase = publicSupabase();

  const { data: joined, error } = await supabase.rpc("lb_join", {
    p_slug: slug,
    p_name: name,
    p_platform: platform,
  });
  if (error || !joined) {
    return NextResponse.redirect(new URL(`/j/${encodeURIComponent(slug)}?error=1`, req.url), 303);
  }
  if ((joined as { error?: string }).error === "rate_limited") {
    return NextResponse.redirect(new URL(`/j/${encodeURIComponent(slug)}?error=busy`, req.url), 303);
  }
  const { id, auth_token } = joined as { id: string; auth_token: string };
  const webCard = new URL(`/c/${id}?t=${auth_token}&new=1`, req.url);

  if (platform === "apple" && appleConfigured()) {
    const { data: bundle } = await supabase.rpc("lb_pass_bundle", { p_pass_id: id, p_token: auth_token });
    if (bundle) {
      try {
        const file = buildApplePass(bundle as PassBundle);
        return new NextResponse(new Uint8Array(file), {
          headers: {
            "Content-Type": "application/vnd.apple.pkpass",
            "Content-Disposition": `attachment; filename="card.pkpass"`,
            "Cache-Control": "no-store",
          },
        });
      } catch (e) {
        console.error("[join] pass signing failed", e);
      }
    }
  }
  return NextResponse.redirect(webCard, 303);
}
