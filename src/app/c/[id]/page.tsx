import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { publicSupabase } from "@/lib/supabase-public";
import { platformOf, type PassBundle } from "@/lib/loyalty";
import { appleConfigured } from "@/lib/apple-pass";
import { WalletCard } from "@/components/wallet-card";
import AutoRefresh from "./auto-refresh";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your rewards card", robots: { index: false } };

// /c/<id>?t=<token> — the card as a web page: the fallback for phones
// without Apple Wallet set up, and the recovery link on the back of the pass.
export default async function WebCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string; new?: string }>;
}) {
  const { id } = await params;
  const { t = "", new: isNew } = await searchParams;
  const { data } = await publicSupabase().rpc("lb_pass_bundle", { p_pass_id: id, p_token: t });
  if (!data) notFound();
  const b = data as PassBundle;
  const platform = platformOf((await headers()).get("user-agent"));
  const qr = await QRCode.toString(b.id, { type: "svg", margin: 1, width: 180 });
  const ready = b.stamps >= b.stamps_required;

  return (
    <main className="min-h-dvh flex flex-col items-center px-5 pt-8 pb-10" style={{ background: "#f3ede2" }}>
      <AutoRefresh />
      {isNew ? (
        <p className="mb-5 text-[15px] font-semibold text-center">You&apos;re in! Bookmark this page or add it to your home screen.</p>
      ) : null}
      <WalletCard
        name={b.business_name}
        reward={b.reward}
        stampsRequired={b.stamps_required}
        stamps={b.stamps}
        bg={b.bg_color}
        fg={b.fg_color}
        accent={b.accent_color}
        member={b.customer_name}
        offer={b.offer}
      >
        <div className="mt-5 bg-white rounded-xl p-3 w-[204px] mx-auto">
          <div dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
        <p className="mt-2 text-center text-[13px] opacity-80">
          {ready ? "Reward ready! Show this at checkout." : "Show this at checkout to get a stamp"}
        </p>
      </WalletCard>

      {platform === "apple" && appleConfigured() ? (
        <a
          href={`/api/wallet/apple/pass/${b.id}?t=${b.auth_token}`}
          className="mt-6 h-[52px] w-full max-w-[340px] rounded-[14px] bg-black text-white text-[17px] font-semibold flex items-center justify-center"
        >
          Add to Apple Wallet
        </a>
      ) : (
        <p className="mt-6 text-[14px] text-stone-500 text-center max-w-[320px]">
          {platform === "apple"
            ? "Tip: tap Share, then Add to Home Screen, to keep your card one tap away."
            : "Tip: open your browser menu and choose Add to Home screen to keep your card one tap away."}
        </p>
      )}

      {b.google_review_url ? (
        <a href={b.google_review_url} className="mt-4 text-[15px] font-medium underline underline-offset-4">
          Enjoying {b.business_name}? Leave a Google review
        </a>
      ) : null}
      <p className="mt-8 text-[12px] text-stone-400">Loyalty card by LocalBoost</p>
    </main>
  );
}
