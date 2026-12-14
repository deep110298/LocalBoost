"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, LocateFixed, MapPin, Search, Star } from "lucide-react";

interface Place {
  place_id: string;
  name: string;
  address: string | null;
  category: string | null;
  type: string | null;
  rating: number | null;
  review_count: number | null;
  lat: number | null;
  lng: number | null;
  photo_name: string | null;
}

const TYPES = ["Cafe", "Bubble tea", "Bakery", "Dessert shop", "Restaurant", "Salon", "Barber", "Car wash", "Other"];

const input =
  "w-full h-[52px] rounded-2xl border-[1.5px] border-black/12 bg-white px-4 text-[17px] outline-none focus:border-[var(--color-ink)] transition-colors";
const label = "block text-[14px] font-semibold mb-1.5";

export default function DemoStart() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<Place[]>([]);
  const [configured, setConfigured] = useState(true);
  const [picked, setPicked] = useState<Place | null>(null);
  const [manual, setManual] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualType, setManualType] = useState("Cafe");

  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (picked || manual) return;
    if (timer.current) clearTimeout(timer.current);
    if (query.trim().length < 2) {
      timer.current = setTimeout(() => setResults([]), 0);
      return;
    }
    timer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const qs = new URLSearchParams({ q: query.trim() });
        if (coords) {
          qs.set("lat", String(coords.lat));
          qs.set("lng", String(coords.lng));
        }
        const res = await fetch(`/api/places/search?${qs}`);
        const data = await res.json();
        setConfigured(data.configured !== false);
        if (data.configured === false) setManual(true);
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
  }, [query, coords, picked, manual]);

  function locate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const shop = picked
      ? { ...picked, shop_name: picked.name }
      : manual && manualName.trim()
        ? { shop_name: manualName.trim(), category: manualType, type: manualType.toLowerCase() }
        : null;
    if (!shop) return setError("Pick your shop from the list, or enter it yourself.");
    setBusy(true);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...shop, owner_name: ownerName, email, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/demo/${data.id}?t=${data.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-6">
      {/* Shop */}
      <div>
        {picked ? (
          <div className="rounded-2xl border-[1.5px] border-[var(--color-ink)] p-4 flex gap-3 items-start">
            <span className="w-9 h-9 rounded-full bg-[var(--color-ink)] text-white grid place-items-center shrink-0">
              <Check size={18} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[17px] font-semibold">{picked.name}</span>
              <span className="block text-[14px] text-[var(--color-muted)]">
                {[picked.category, picked.address].filter(Boolean).join(" · ")}
              </span>
            </span>
            <button type="button" onClick={() => setPicked(null)} className="text-[14px] underline underline-offset-4 shrink-0">
              Change
            </button>
          </div>
        ) : manual ? (
          <div className="flex flex-col gap-4">
            {!configured ? null : (
              <button type="button" onClick={() => setManual(false)} className="self-start text-[14px] underline underline-offset-4">
                Back to search
              </button>
            )}
            <div>
              <label className={label} htmlFor="manual-name">Shop name</label>
              <input id="manual-name" className={input} value={manualName} onChange={(e) => setManualName(e.target.value)} maxLength={80} placeholder="Chai & Co" />
            </div>
            <div>
              <span className={label}>Type of shop</span>
              <div className="flex flex-wrap gap-2">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setManualType(t)}
                    className={`h-11 px-4 rounded-full border-[1.5px] text-[15px] ${manualType === t ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]" : "border-black/12"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className={label} htmlFor="shop-search">Search your shop&apos;s name</label>
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                id="shop-search"
                className={`${input} pl-11`}
                value={query}
                autoComplete="off"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Chai & Co Edison"
              />
              {searching && <Loader2 size={18} className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[var(--color-muted)]" />}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 text-[14px]">
              <button type="button" onClick={locate} className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-ink)]">
                {locating ? <Loader2 size={15} className="animate-spin" /> : <LocateFixed size={15} />}
                {coords ? "Showing shops near you" : "Use my location to find it faster"}
              </button>
              <button type="button" onClick={() => setManual(true)} className="underline underline-offset-4">
                Enter it myself
              </button>
            </div>
            {results.length > 0 && (
              <ul className="mt-3 rounded-2xl border-[1.5px] border-black/10 divide-y divide-black/[0.07] overflow-hidden">
                {results.map((r) => (
                  <li key={r.place_id}>
                    <button
                      type="button"
                      onClick={() => setPicked(r)}
                      className="w-full text-left px-4 py-3.5 flex gap-3 items-start hover:bg-black/[0.03]"
                    >
                      <MapPin size={18} className="mt-0.5 text-[var(--color-stamp)] shrink-0" />
                      <span className="flex-1 min-w-0">
                        <span className="block text-[16px] font-semibold">{r.name}</span>
                        <span className="block text-[13.5px] text-[var(--color-muted)] truncate">
                          {[r.category, r.address].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      {r.rating ? (
                        <span className="text-[13px] text-[var(--color-muted)] inline-flex items-center gap-1 shrink-0">
                          <Star size={13} className="fill-current" /> {r.rating.toFixed(1)}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Contact */}
      <div className="rounded-3xl bg-[var(--color-paper-deep)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="text-[15px] font-semibold">Where should we send your demo?</div>
        <div>
          <label className={label} htmlFor="owner-name">Your name</label>
          <input id="owner-name" required className={input} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} autoComplete="name" maxLength={80} />
        </div>
        <div>
          <label className={label} htmlFor="owner-email">Email</label>
          <input id="owner-email" required type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" />
        </div>
        <div>
          <label className={label} htmlFor="owner-phone">Phone</label>
          <input id="owner-phone" required type="tel" className={input} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="(732) 555-0142" />
        </div>
        <p className="text-[13px] text-[var(--color-muted)] leading-relaxed">
          We&apos;ll use these only to send your demo and follow up about LocalBoost. No spam, and we never share them.
        </p>
      </div>

      {error && <p className="text-[15px] text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="h-14 rounded-full bg-[var(--color-stamp)] text-white text-[17px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--color-stamp-dark)] disabled:opacity-70"
      >
        {busy ? <Loader2 size={20} className="animate-spin" /> : null}
        {busy ? "Building your card…" : "Build my card"}
      </button>
    </form>
  );
}
