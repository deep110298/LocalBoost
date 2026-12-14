import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { Logo } from "@/components/logo";
import { publicSupabase } from "@/lib/supabase-public";
import { appleConfigured } from "@/lib/apple-pass";
import { placesConfigured } from "@/lib/places";
import { appUrl, platformOf } from "@/lib/loyalty";
import type { DemoLead } from "@/lib/demo";
import { PALETTES } from "@/lib/demo-style";
import DemoResult from "./demo-result";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your demo card | LocalBoost", robots: { index: false } };

export default async function DemoResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t = "" } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await publicSupabase().rpc("lb_get_demo", { p_id: id, p_token: t });
  if (!data) notFound();
  const lead = data as DemoLead;
  const platform = platformOf((await headers()).get("user-agent"));
  const pageUrl = `${appUrl()}/demo/${id}?t=${t}`;
  const qr = await QRCode.toString(pageUrl, { type: "svg", margin: 1 });

  return (
    <div className="min-h-screen bg-white text-[var(--color-ink)]">
      <header className="border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" aria-label="LocalBoost home">
            <Logo size={30} />
          </Link>
          <span className="font-mono text-[12px] tracking-[0.08em] uppercase text-[var(--color-muted)]">Free demo</span>
        </div>
      </header>
      <DemoResult
        lead={lead}
        token={t}
        palettes={Object.entries(PALETTES).map(([id, p]) => ({ id, ...p }))}
        walletReady={appleConfigured()}
        isApple={platform === "apple"}
        qrSvg={qr}
        photoUrl={lead.photo_name && placesConfigured() ? `/api/places/photo?name=${encodeURIComponent(lead.photo_name)}` : null}
      />
    </div>
  );
}
