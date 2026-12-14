// Hand-built illustrations for the landing page: no stock photos, no
// generated images. Everything is CSS/SVG so it stays crisp and light.
import { WalletCard } from "@/components/wallet-card";

const DEMO = {
  name: "Chai & Co",
  reward: "Free masala chai",
  bg: "#22402f",
  fg: "#fbf6ea",
  accent: "#f1c26b",
};

/** A worn paper punch card: the thing we replace. */
export function PaperPunchCard({ className = "" }: { className?: string }) {
  const stamped = [0, 1, 2, 3, 4];
  const tilt = [-8, 5, -3, 9, -6];
  return (
    <div className={className}>
    <div
      className="relative w-[290px] h-[176px] rounded-[10px] p-5 grain shadow-[0_18px_40px_-18px_rgba(26,23,18,0.45)]"
      style={{ background: "#e6d8bd" }}
    >
      {/* coffee ring */}
      <span className="absolute right-5 bottom-3 w-[86px] h-[86px] rounded-full border-[5px] border-[#8a5a2b]/15" />
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[26px] leading-none text-[#3a2a17]">Chai &amp; Co</span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-[#3a2a17]/70">LOYALTY</span>
      </div>
      <p className="mt-1 text-[12px] text-[#3a2a17]/75">Buy 7 chais, the 8th is on us.</p>
      <div className="mt-5 grid grid-cols-4 gap-x-4 gap-y-3 w-fit">
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={i}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{
              border: stamped.includes(i) ? "none" : "1.5px dashed rgba(58,42,23,0.35)",
            }}
          >
            {stamped.includes(i) && (
              <span
                className="w-9 h-9 rounded-full border-[2.5px] flex items-center justify-center font-mono text-[9px] font-bold"
                style={{
                  borderColor: "#c8321e",
                  color: "#c8321e",
                  opacity: 0.82,
                  transform: `rotate(${tilt[i]}deg)`,
                }}
              >
                C&amp;C
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
    </div>
  );
}

function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div
        className="relative w-[270px] rounded-[46px] p-[10px] shadow-[0_40px_80px_-30px_rgba(26,23,18,0.6)]"
        style={{ background: "#1a1712" }}
      >
        <span className="absolute left-1/2 -translate-x-1/2 top-[18px] w-[86px] h-[24px] rounded-full bg-black z-10" />
        <div className="rounded-[37px] overflow-hidden min-h-[540px] relative">{children}</div>
      </div>
    </div>
  );
}

/** iPhone with the card in Wallet and the stamp notification on top. */
export function WalletPhone({ className = "" }: { className?: string }) {
  return (
    <PhoneFrame className={className}>
      <div className="bg-[#f2f1ee] text-[#1a1712] min-h-[540px] px-3 pt-12 pb-6">
        {/* notification banner */}
        <div className="rounded-[18px] bg-white/95 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] p-3 flex gap-2.5 items-start">
          <span className="w-8 h-8 rounded-[9px] shrink-0 flex flex-col justify-center gap-[3px] px-[6px]" style={{ background: DEMO.bg }}>
            <span className="h-[3px] rounded bg-[#f1c26b]" />
            <span className="h-[3px] rounded bg-white/80" />
            <span className="h-[3px] rounded bg-white/50" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="flex justify-between text-[11px] text-stone-500">
              <span className="font-semibold text-stone-800">Chai &amp; Co</span> now
            </span>
            <span className="block text-[12.5px] leading-snug text-stone-800">Stamp added: 6/8</span>
          </span>
        </div>
        <div className="mt-6 mb-2 px-1 flex items-center justify-between">
          <span className="text-[22px] font-bold tracking-tight">Wallet</span>
          <span className="w-7 h-7 rounded-full bg-black/5" />
        </div>
        <div className="mx-1 h-[30px] rounded-t-[16px] bg-[#3b6ea8]" />
        <div className="mx-1 -mt-[10px] h-[30px] rounded-t-[16px] bg-[#1a1712]" />
        <div className="scale-[0.92] origin-top -mx-2 -mt-[12px]">
          <WalletCard
            name={DEMO.name}
            reward={DEMO.reward}
            stampsRequired={8}
            stamps={6}
            bg={DEMO.bg}
            fg={DEMO.fg}
            accent={DEMO.accent}
            member="Priya"
          />
        </div>
      </div>
    </PhoneFrame>
  );
}

/** The shop's phone running the stamper. */
export function StamperPhone({ className = "" }: { className?: string }) {
  return (
    <PhoneFrame className={className}>
      <div className="bg-[#f3ede2] text-[#1a1712] min-h-[540px] px-4 pt-12 pb-6">
        <div className="text-[11px] font-mono tracking-[0.12em] text-[#6f675b]">STAMPER</div>
        <div className="text-[22px] font-bold tracking-tight">Stamp a card</div>
        <div className="mt-4 rounded-2xl bg-black aspect-[4/3] relative overflow-hidden">
          <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at 40% 40%, #4a4a44, #0d0d0c 70%)" }} />
          <div className="absolute inset-[20%] border-2 border-white/80 rounded-xl grid place-items-center">
            <QrGlyph />
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-[#fffdf8] border border-black/10 p-4">
          <div className="text-[11px] text-[#6f675b] uppercase tracking-wide">Member</div>
          <div className="text-[19px] font-bold">Priya</div>
          <div className="mt-2 flex gap-1.5">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="w-[18px] h-[18px] rounded-full border-2" style={{ borderColor: "#c8321e", background: i < 6 ? "#c8321e" : "transparent" }} />
            ))}
          </div>
          <div className="mt-3 h-11 rounded-xl text-white text-[15px] font-semibold grid place-items-center" style={{ background: "#c8321e" }}>
            Add stamp
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function QrGlyph() {
  // Decorative QR-style pattern with the three finder squares (not scannable).
  const data = [
    "00000000100010",
    "00000000011100",
    "00000000101010",
    "10110101110011",
    "01101011001101",
    "11010110110110",
    "00000000101011",
    "00000000010110",
    "00000000111001",
  ];
  const finder = (x: number, y: number) => (
    <g key={`f${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#fff" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#111" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#fff" />
    </g>
  );
  return (
    <svg width="76" height="76" viewBox="0 0 21 21" shapeRendering="crispEdges">
      {data.flatMap((row, y) =>
        row.split("").map((c, x) =>
          c === "1" ? <rect key={`${x}-${y}`} x={x + 7} y={y + 6} width="1" height="1" fill="#fff" /> : null
        )
      )}
      {[3, 9, 15, 19].map((y) => [0, 2, 4].map((x) => <rect key={`l${x}${y}`} x={x + (y % 2)} y={y} width="1" height="1" fill="#fff" />))}
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </svg>
  );
}

/** Till receipt that times the whole signup. */
export function SignupReceipt() {
  const rows: [string, string][] = [
    ["14:41:03", "Scans the QR stand"],
    ["14:41:07", "Types “Priya”"],
    ["14:41:12", "Card saved to Apple Wallet"],
  ];
  const later: [string, string][] = [
    ["15:02:40", "Cashier scans her card"],
    ["15:02:41", "Stamp 2 of 8 lands on her phone"],
  ];
  return (
    <div className="w-full max-w-[360px] mx-auto rotate-[1.2deg]">
      <div className="receipt-edge bg-[#fffdf8] px-6 pt-7 pb-10 font-mono text-[12.5px] text-[#1a1712] shadow-[0_24px_50px_-28px_rgba(26,23,18,0.5)]">
        <div className="text-center leading-relaxed">
          <div className="font-bold tracking-[0.2em]">CHAI &amp; CO</div>
          <div className="text-[#6f675b]">NEW MEMBER · MON DEC 14</div>
        </div>
        <div className="my-4 border-t border-dashed border-black/25" />
        {rows.map(([t, d]) => (
          <div key={t} className="flex gap-4 py-1">
            <span className="text-[#6f675b]">{t}</span>
            <span>{d}</span>
          </div>
        ))}
        <div className="my-3 text-center text-[#6f675b] text-[11px] tracking-[0.2em]">— NEXT VISIT —</div>
        {later.map(([t, d]) => (
          <div key={t} className="flex gap-4 py-1">
            <span className="text-[#6f675b]">{t}</span>
            <span>{d}</span>
          </div>
        ))}
        <div className="my-4 border-t border-dashed border-black/25" />
        <div className="flex justify-between font-bold">
          <span>TIME TO JOIN</span>
          <span>9 SEC</span>
        </div>
        <div className="flex justify-between">
          <span>APPS DOWNLOADED</span>
          <span>0</span>
        </div>
        <div className="flex justify-between">
          <span>FORMS FILLED</span>
          <span>0</span>
        </div>
        <div className="mt-5 text-center text-[11px] text-[#6f675b]">THANK YOU · COME AGAIN</div>
      </div>
    </div>
  );
}

/** Rubber-stamp badge. */
export function RubberStamp({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-grid place-items-center w-[132px] h-[132px] rounded-full border-[3px] border-double text-center font-mono text-[11px] font-bold leading-tight tracking-[0.12em] uppercase -rotate-12 ${className}`}
      style={{ borderColor: "#c8321e", color: "#c8321e" }}
    >
      <span className="px-4 text-[12px]">{children}</span>
    </span>
  );
}
