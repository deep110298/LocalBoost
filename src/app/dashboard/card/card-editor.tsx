"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { WalletCard } from "@/components/wallet-card";

type Form = {
  name: string;
  google_review_url: string;
  stamps_required: number;
  reward: string;
  bg_color: string;
  fg_color: string;
  accent_color: string;
  ask_name: boolean;
  offer: string;
};

const PRESETS = [
  { label: "Espresso", bg_color: "#1c1917", fg_color: "#ffffff", accent_color: "#f5c542" },
  { label: "Chili", bg_color: "#b42318", fg_color: "#ffffff", accent_color: "#fde68a" },
  { label: "Matcha", bg_color: "#2f5d3a", fg_color: "#ffffff", accent_color: "#d9f99d" },
  { label: "Berry", bg_color: "#6d28d9", fg_color: "#ffffff", accent_color: "#fbcfe8" },
  { label: "Cream", bg_color: "#f6efe4", fg_color: "#1c1917", accent_color: "#b45309" },
];

export default function CardEditor({ initial }: { initial: Form }) {
  const router = useRouter();
  const [f, setF] = useState<Form>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const offerChanged = f.offer.trim() !== initial.offer.trim();

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg({
        ok: true,
        text: data.pushed ? `Saved. ${data.pushed} cards updated.` : "Saved.",
      });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't save" });
    } finally {
      setSaving(false);
    }
  }

  const label = "block text-[13px] font-semibold text-stone-500 uppercase tracking-wide mb-1.5";
  const input = "w-full h-12 rounded-xl border border-stone-200 bg-white px-3.5 text-[16px] outline-none focus:border-stone-900";

  return (
    <div className="grid md:grid-cols-[1fr_360px] gap-6 items-start">
      <div className="card p-5 flex flex-col gap-5">
        <div>
          <label className={label}>Shop name</label>
          <input className={input} value={f.name} maxLength={40} placeholder="e.g. Chai & Co" onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="grid grid-cols-[1fr_120px] gap-3">
          <div>
            <label className={label}>Reward</label>
            <input className={input} value={f.reward} maxLength={60} placeholder="Free drink" onChange={(e) => set("reward", e.target.value)} />
          </div>
          <div>
            <label className={label}>Stamps</label>
            <input
              className={input}
              type="number"
              min={3}
              max={20}
              value={f.stamps_required}
              onChange={(e) => set("stamps_required", Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className={label}>Colors</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setF((s) => ({ ...s, bg_color: p.bg_color, fg_color: p.fg_color, accent_color: p.accent_color }))}
                className="flex items-center gap-2 h-10 px-3 rounded-full border border-stone-200 text-[14px]"
              >
                <span className="w-5 h-5 rounded-full" style={{ background: p.bg_color, boxShadow: `inset 0 0 0 4px ${p.accent_color}` }} />
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-4 text-[14px] text-stone-600">
            {(["bg_color", "fg_color", "accent_color"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="color" value={f[k]} onChange={(e) => set(k, e.target.value)} className="w-9 h-9 rounded" />
                {k === "bg_color" ? "Card" : k === "fg_color" ? "Text" : "Accent"}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className={label}>Latest offer (optional)</label>
          <input
            className={input}
            value={f.offer}
            maxLength={120}
            placeholder="Free cookie with any drink this Friday"
            onChange={(e) => set("offer", e.target.value)}
          />
          <p className="text-[13px] text-stone-500 mt-1.5">
            {offerChanged && f.offer.trim()
              ? "When you save, every member with Apple Wallet gets this on their lock screen. Use it a couple of times a month at most."
              : "Shows on the card. Changing it sends a lock-screen notice to members."}
          </p>
        </div>

        <div>
          <label className={label}>Google review link (optional)</label>
          <input
            className={input}
            value={f.google_review_url}
            placeholder="https://g.page/r/…/review"
            onChange={(e) => set("google_review_url", e.target.value)}
          />
          <p className="text-[13px] text-stone-500 mt-1.5">Shown on the back of the card.</p>
        </div>

        <label className="flex items-center justify-between gap-3">
          <span>
            <span className="block text-[16px] font-medium">Ask for first name</span>
            <span className="block text-[13px] text-stone-500">Off = join with zero typing, but staff can&apos;t search by name.</span>
          </span>
          <input type="checkbox" checked={f.ask_name} onChange={(e) => set("ask_name", e.target.checked)} className="w-6 h-6 accent-[var(--color-chili)]" />
        </label>

        <button onClick={save} disabled={saving} className="btn-primary gap-2">
          {saving && <Loader2 size={18} className="animate-spin" />} Save card
        </button>
        {msg && <p className={`text-[15px] ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
      </div>

      <div className="md:sticky md:top-6">
        <div className="text-[13px] font-semibold text-stone-500 uppercase tracking-wide mb-2 text-center">Preview</div>
        <WalletCard
          name={f.name || "Your shop"}
          reward={f.reward || "Your reward"}
          stampsRequired={Math.min(Math.max(f.stamps_required || 10, 3), 20)}
          stamps={3}
          bg={f.bg_color}
          fg={f.fg_color}
          accent={f.accent_color}
          member={f.ask_name ? "Priya" : null}
          offer={f.offer || null}
        />
      </div>
    </div>
  );
}
