"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

// A plain GET form: a real navigation is what lets iOS open the
// Wallet sheet for the .pkpass response.
export default function JoinForm({
  slug,
  askName,
  platform,
  walletReady,
}: {
  slug: string;
  askName: boolean;
  platform: "apple" | "android" | "other";
  walletReady: boolean;
}) {
  const toWallet = platform === "apple" && walletReady;
  const [busy, setBusy] = useState(false);
  return (
    <form
      action={`/api/join/${encodeURIComponent(slug)}`}
      method="get"
      onSubmit={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 6000);
      }}
      className="mt-6 w-full max-w-[340px] flex flex-col gap-3"
    >
      {askName ? (
        <input
          name="name"
          autoFocus
          autoComplete="given-name"
          autoCapitalize="words"
          enterKeyHint="go"
          maxLength={40}
          placeholder="Your first name"
          className="h-[52px] rounded-[14px] border border-stone-300 bg-white px-4 text-[17px] outline-none focus:border-stone-900"
        />
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="h-[52px] rounded-[14px] bg-black text-white text-[17px] font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition"
      >
        {busy ? <Loader2 size={20} className="animate-spin" /> : <WalletGlyph />}
        {busy ? (toWallet ? "Opening Wallet…" : "Getting your card…") : toWallet ? "Add to Apple Wallet" : "Get my card"}
      </button>
    </form>
  );
}

function WalletGlyph() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <rect x="1" y="1" width="20" height="16" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M1 6h20M1 10h20" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
