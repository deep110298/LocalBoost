"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import jsQR from "jsqr";
import { Camera, Check, Gift, Loader2, Search, X } from "lucide-react";
import { createClient } from "@/lib/supabase";

interface Card {
  id: string;
  customer_name: string | null;
  stamps: number;
  rewards_redeemed: number;
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function Stamper() {
  const params = useSearchParams();
  const [supabase] = useState(createClient);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const [scanning, setScanning] = useState(false);
  const [required, setRequired] = useState(10);
  const [card, setCard] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Card[]>([]);

  useEffect(() => {
    supabase
      .from("loyalty_programs")
      .select("stamps_required")
      .limit(1)
      .single()
      .then(({ data }) => data && setRequired(data.stamps_required));
  }, [supabase]);

  const loadCard = useCallback(
    async (id: string) => {
      setMsg(null);
      const { data } = await supabase
        .from("passes")
        .select("id, customer_name, stamps, rewards_redeemed")
        .eq("id", id)
        .single();
      if (!data) {
        setMsg({ ok: false, text: "That card isn't from your shop." });
        return;
      }
      setCard(data as Card);
    },
    [supabase]
  );

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  }, []);

  useEffect(() => {
    const id = params.get("pass");
    if (id && UUID.test(id)) void Promise.resolve().then(() => loadCard(id));
  }, [params, loadCard]);

  useEffect(() => stopCamera, [stopCamera]);

  async function startCamera() {
    setMsg(null);
    setCard(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setScanning(true);
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      const tick = () => {
        const canvas = canvasRef.current;
        if (canvas && video.readyState >= 2) {
          const w = 480;
          const h = Math.round((video.videoHeight / video.videoWidth) * w) || 360;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(video, 0, 0, w, h);
          const found = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
          const id = found?.data.match(UUID)?.[0];
          if (id) {
            navigator.vibrate?.(60);
            stopCamera();
            loadCard(id);
            return;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMsg({ ok: false, text: "Camera blocked. Allow camera access for this site, or search by name below." });
      stopCamera();
    }
  }

  async function act(action: "stamp" | "redeem") {
    if (!card) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/stamp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pass_id: card.id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCard({ ...card, stamps: data.pass.stamps, rewards_redeemed: data.pass.rewards_redeemed });
      setMsg({ ok: true, text: action === "stamp" ? "Stamp added" : "Reward redeemed" });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Something went wrong" });
    } finally {
      setBusy(false);
    }
  }

  async function search(q: string) {
    setQuery(q);
    if (q.trim().length < 2) return setResults([]);
    const { data } = await supabase
      .from("passes")
      .select("id, customer_name, stamps, rewards_redeemed")
      .ilike("customer_name", `%${q.trim()}%`)
      .order("last_visit_at", { ascending: false, nullsFirst: false })
      .limit(8);
    setResults((data as Card[]) ?? []);
  }

  const full = card ? card.stamps >= required : false;

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight mb-1">Stamp a card</h1>
      <p className="text-[15px] text-stone-500 mb-5">Scan the QR on the customer&apos;s Wallet card.</p>

      <div className="card overflow-hidden mb-4">
        <div className={`relative bg-black aspect-[4/3] ${scanning ? "" : "hidden"}`}>
          <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
          <div className="absolute inset-[18%] border-2 border-white/80 rounded-2xl" />
          <button
            onClick={stopCamera}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
            aria-label="Stop camera"
          >
            <X size={20} />
          </button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
        {!scanning && !card && (
          <button onClick={startCamera} className="w-full p-8 flex flex-col items-center gap-3 active:bg-stone-50">
            <span className="w-16 h-16 rounded-2xl flex items-center justify-center text-white" style={{ background: "var(--color-chili)" }}>
              <Camera size={30} />
            </span>
            <span className="text-[17px] font-semibold">Tap to scan</span>
          </button>
        )}

        {card && (
          <div className="p-5">
            <div className="text-[13px] text-stone-500 uppercase tracking-wide">Member</div>
            <div className="text-[22px] font-bold">{card.customer_name || "Guest"}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: required }).map((_, i) => (
                <span
                  key={i}
                  className="w-7 h-7 rounded-full border-2"
                  style={{
                    borderColor: "var(--color-chili)",
                    background: i < card.stamps ? "var(--color-chili)" : "transparent",
                  }}
                />
              ))}
            </div>
            <div className="mt-2 text-[14px] text-stone-500">
              {Math.min(card.stamps, required)} of {required} stamps · {card.rewards_redeemed} rewards so far
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              {full ? (
                <button onClick={() => act("redeem")} disabled={busy} className="btn-primary gap-2">
                  {busy ? <Loader2 className="animate-spin" size={20} /> : <Gift size={20} />} Redeem reward
                </button>
              ) : (
                <button onClick={() => act("stamp")} disabled={busy} className="btn-primary gap-2">
                  {busy ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />} Add stamp
                </button>
              )}
              <button onClick={startCamera} className="btn-secondary">Scan next card</button>
            </div>
          </div>
        )}
      </div>

      {msg && (
        <div
          className={`rounded-xl px-4 py-3 mb-4 text-[15px] font-medium ${
            msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <h2 className="text-[15px] font-semibold text-stone-500 uppercase tracking-wide mb-2 px-1">
        No phone? Find by name
      </h2>
      <div className="card p-3">
        <div className="flex items-center gap-2 px-2">
          <Search size={18} className="text-stone-400" />
          <input
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Customer's first name"
            className="flex-1 h-11 outline-none text-[16px] bg-transparent"
          />
        </div>
        {results.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              setCard(r);
              setResults([]);
              setQuery("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="w-full flex justify-between items-center px-2 py-3 border-t border-stone-100 text-left"
          >
            <span className="text-[16px]">{r.customer_name}</span>
            <span className="text-[14px] text-stone-500">
              {r.stamps}/{required}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function StampPage() {
  return (
    <Suspense>
      <Stamper />
    </Suspense>
  );
}
