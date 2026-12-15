import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import DemoStart from "./demo-start";

export const metadata: Metadata = {
  title: "Free demo — see your shop's loyalty card | LocalBoost",
  description: "Find your shop, see your own Apple Wallet stamp card and an estimate of what it could bring back. Free, about a minute.",
};

export default function DemoPage() {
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
      <main className="max-w-xl mx-auto px-5 pt-10 pb-20">
        <div className="font-mono text-[13px] tracking-[0.08em] uppercase text-[var(--color-stamp)]">Step 1 of 3</div>
        <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-[44px] sm:text-[56px] mt-3">
          Let&apos;s find your shop.
        </h1>
        <p className="mt-4 text-[17px] text-[var(--color-muted)] leading-relaxed">
          We&apos;ll build your loyalty card with your shop&apos;s name and colors, and you can add it to your own Wallet.
          Takes about a minute.
        </p>
        <DemoStart />
      </main>
    </div>
  );
}
