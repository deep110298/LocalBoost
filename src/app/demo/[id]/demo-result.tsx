"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Star } from "lucide-react";
import { WalletCard } from "@/components/wallet-card";
import type { DemoLead } from "@/lib/demo";
import { ASSUMPTION_TEXT, estimate, money, PRICE_PER_MONTH, range } from "@/lib/estimate";

type Palette = { id: string; label: string; bg_color: string; fg_color: string; accent_color: string };

const label = "block text-[14px] font-semibold mb-1.5";
const input =
  "w-full h-[52px] rounded-2xl border-[1.5px] border-black/12 bg-white px-4 text-[17px] outline-none focus:border-[var(--color-ink)]";

export default function DemoResult({
  lead,
  token,
  palettes,
  walletReady,
  isApple,
  qrSvg,
  photoUrl,
}: {
  lead: DemoLead;
  token: string;
  palettes: Palette[];
  walletReady: boolean;
  isApple: boolean;
  qrSvg: string;
  photoUrl: string | null;
}) {
  const [card, setCard] = useState({
    reward: lead.reward,
    stamps_required: lead.stamps_required,
    bg_color: lead.bg_color,
    fg_color: lead.fg_color,
    accent_color: lead.accent_color,
  });
  const [customers, setCustomers] = useState(lead.customers_per_day ? String(lead.customers_per_day) : "");
  const [ticket, setTicket] = useState(lead.avg_ticket ? String(lead.avg_ticket) : "");
  const [openDays, setOpenDays] = useState("26");
  const [saved, setSaved] = useState(false);
  const firstName = lead.owner_name.split(" ")[0];

  const est = useMemo(
    () =>
      estimate({
        customersPerDay: Number(customers),
        avgTicket: Number(ticket),
        openDays: Number(openDays),
        stampsRequired: card.stamps_required,
      }),
    [customers, ticket, openDays, card.stamps_required]
  );

  // Save tweaks and estimate inputs (debounced) so the demo link reopens as left.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const body: Record<string, unknown> = { ...card };
      if (Number(customers) > 0) body.customers_per_day = Number(customers);
      if (Number(ticket) > 0) body.avg_ticket = Number(ticket);
      if (est) body.estimate = { ...est, openDays: Number(openDays) };
      const res = await fetch(`/api/demo/${lead.id}?t=${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).catch(() => null);
      if (res?.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }
    }, 700);
  }, [card, customers, ticket, openDays, est, lead.id, token]);

  const passUrl = `/api/demo/${lead.id}/pass?t=${token}`;

  return (
    <main className="max-w-6xl mx-auto px-5 pt-10 pb-24">
      {/* Step 2: the card */}
      <section className="grid lg:grid-cols-[1fr_1fr] gap-12 items-start">
        <div>
          <div className="font-mono text-[13px] tracking-[0.08em] uppercase text-[var(--color-stamp)]">Step 2 of 3</div>
          <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-[44px] sm:text-[60px] mt-3">
            {firstName}, here&apos;s {lead.shop_name}&apos;s card.
          </h1>
          {(lead.rating || lead.address) && (
            <p className="mt-4 text-[15px] text-[var(--color-muted)] flex flex-wrap items-center gap-x-3 gap-y-1">
              {lead.category && <span>{lead.category}</span>}
              {lead.address && <span>{lead.address}</span>}
              {lead.rating ? (
                <span className="inline-flex items-center gap-1">
                  <Star size={14} className="fill-current" /> {Number(lead.rating).toFixed(1)}
                  {lead.review_count ? ` (${lead.review_count.toLocaleString("en-US")} reviews)` : ""}
                </span>
              ) : null}
            </p>
          )}
          {lead.summary && <p className="mt-5 text-[18px] leading-relaxed max-w-[520px]">{lead.summary}</p>}

          <div className="mt-8 flex flex-col gap-5 max-w-[520px]">
            <div>
              <span className={label}>Colors</span>
              <div className="flex flex-wrap gap-2.5">
                {palettes.map((p) => {
                  const on = p.bg_color === card.bg_color && p.accent_color === card.accent_color;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-label={p.label}
                      aria-pressed={on}
                      onClick={() => setCard((c) => ({ ...c, bg_color: p.bg_color, fg_color: p.fg_color, accent_color: p.accent_color }))}
                      className={`w-12 h-12 rounded-full border border-black/10 grid place-items-center ${on ? "ring-2 ring-offset-2 ring-[var(--color-ink)]" : ""}`}
                      style={{ background: p.bg_color }}
                    >
                      <span className="w-4 h-4 rounded-full" style={{ background: p.accent_color }} />
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-[1fr_110px] gap-3">
              <div>
                <label className={label} htmlFor="reward">Reward</label>
                <input id="reward" className={input} value={card.reward} maxLength={60} onChange={(e) => setCard((c) => ({ ...c, reward: e.target.value }))} />
              </div>
              <div>
                <label className={label} htmlFor="stamps">Stamps</label>
                <select
                  id="stamps"
                  className={input}
                  value={card.stamps_required}
                  onChange={(e) => setCard((c) => ({ ...c, stamps_required: Number(e.target.value) }))}
                >
                  {[5, 6, 7, 8, 9, 10, 12].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-[13px] text-[var(--color-muted)] h-4">{saved ? "Saved" : ""}</p>
          </div>
        </div>

        <div className="lg:sticky lg:top-8">
          <div className="relative rounded-[28px] overflow-hidden bg-[var(--color-paper-deep)] px-5 py-12 sm:px-10">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 blur-[2px] scale-105" />
            )}
            <div className="relative">
              <WalletCard
                name={lead.shop_name}
                reward={card.reward || "Your reward"}
                stampsRequired={card.stamps_required}
                stamps={1}
                bg={card.bg_color}
                fg={card.fg_color}
                accent={card.accent_color}
                member={firstName}
                className="max-w-[380px] shadow-[0_40px_70px_-30px_rgba(0,0,0,0.6)]"
              />
            </div>
          </div>

          <div className="mt-5">
            {walletReady && isApple ? (
              <a
                href={passUrl}
                className="h-14 w-full rounded-full bg-black text-white text-[17px] font-semibold flex items-center justify-center gap-2"
              >
                Add to my Apple Wallet
              </a>
            ) : walletReady ? (
              <div className="rounded-2xl border-[1.5px] border-black/10 p-4 flex gap-4 items-center">
                <div className="w-[104px] shrink-0" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                <p className="text-[15px] leading-snug">
                  <b>Scan with your iPhone</b> to add this card to your own Apple Wallet and see it the way your customers will.
                </p>
              </div>
            ) : (
              <p className="text-[14px] text-[var(--color-muted)]">
                This is exactly how the card looks in Apple Wallet. Adding it to your own phone switches on when we set up your shop.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Step 3: the numbers */}
      <section className="mt-24 rounded-[32px] bg-[var(--color-ink)] text-white p-6 sm:p-10 lg:p-14">
        <div className="font-mono text-[13px] tracking-[0.08em] uppercase text-[#ff8a72]">Step 3 of 3</div>
        <h2 className="font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-[40px] sm:text-[60px] mt-3 max-w-[820px]">
          What it could bring back to {lead.shop_name}.
        </h2>
        <p className="mt-4 text-[17px] text-white/70 max-w-[620px]">
          Two numbers from you, and we&apos;ll show a range. It&apos;s an estimate, not a promise, and every assumption is listed below.
        </p>

        <div className="mt-8 grid sm:grid-cols-3 gap-3 max-w-[760px]">
          {[
            { id: "cpd", l: "Customers a day", v: customers, set: setCustomers, ph: "e.g. 120", step: "1" },
            { id: "tkt", l: "Average ticket ($)", v: ticket, set: setTicket, ph: "e.g. 6.50", step: "0.5" },
            { id: "days", l: "Days open a month", v: openDays, set: setOpenDays, ph: "26", step: "1" },
          ].map((f) => (
            <div key={f.id}>
              <label htmlFor={f.id} className="block text-[14px] text-white/70 mb-1.5">{f.l}</label>
              <input
                id={f.id}
                type="number"
                inputMode="decimal"
                min="0"
                step={f.step}
                value={f.v}
                placeholder={f.ph}
                onChange={(e) => f.set(e.target.value)}
                className="w-full h-[56px] rounded-2xl bg-white/[0.08] border border-white/10 px-4 text-[20px] outline-none focus:border-white/50"
              />
            </div>
          ))}
        </div>

        {est ? (
          <>
            <div className="mt-10 grid md:grid-cols-3 gap-3">
              <Stat label="Members in about 3 months" value={range(est.members)} />
              <Stat label="Extra visits a month" value={range(est.extraVisits)} />
              <Stat label="Extra sales a month" value={range(est.extraSales, money)} accent />
            </div>
            <div className="mt-3 rounded-2xl bg-white/[0.06] px-5 py-4 text-[15px] text-white/80 leading-relaxed">
              After the cost of free rewards ({range(est.rewardCost, money)}) and LocalBoost ({money(PRICE_PER_MONTH)}), that&apos;s about{" "}
              <b className="text-white">{range(est.net, money)} a month</b> left over. It pays for itself at{" "}
              <b className="text-white">{est.breakEvenVisits} extra {est.breakEvenVisits === 1 ? "visit" : "visits"} a month</b>.
            </div>
          </>
        ) : (
          <p className="mt-10 text-[16px] text-white/60">Fill in your customers a day and average ticket to see your estimate.</p>
        )}

        <details className="mt-8 group max-w-[760px]">
          <summary className="list-none cursor-pointer text-[15px] underline underline-offset-4 text-white/80">How we worked this out</summary>
          <ul className="mt-4 space-y-2 text-[15px] text-white/70 leading-relaxed">
            {ASSUMPTION_TEXT.map((a) => (
              <li key={a} className="flex gap-2.5">
                <Check size={16} className="mt-1 shrink-0 text-[#ff8a72]" />
                {a}
              </li>
            ))}
            <li className="flex gap-2.5">
              <Check size={16} className="mt-1 shrink-0 text-[#ff8a72]" />
              The low number uses the cautious end of each range, the high number the hopeful end. Real results depend on
              your reward, your staff offering the card, and how often your customers already come in.
            </li>
          </ul>
        </details>
      </section>

      {/* Close */}
      <section className="mt-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-[36px] sm:text-[48px]">Like how it looks?</h2>
          <p className="mt-2 text-[17px] text-[var(--color-muted)]">
            Start free for 30 days, then {money(PRICE_PER_MONTH)} a month. We&apos;ll bring your QR stand and set it up with you.
          </p>
        </div>
        <Link
          href="/login"
          className="h-14 px-8 rounded-full bg-[var(--color-stamp)] text-white text-[17px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 hover:bg-[var(--color-stamp-dark)]"
        >
          Start my free month <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ${accent ? "bg-[var(--color-stamp)]" : "bg-white/[0.08]"}`}>
      <div className={`text-[14px] ${accent ? "text-white/85" : "text-white/60"}`}>{label}</div>
      <div className="font-display font-extrabold tracking-[-0.03em] text-[40px] sm:text-[48px] leading-none mt-2">{value}</div>
    </div>
  );
}
