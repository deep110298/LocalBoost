// A look-alike of the Wallet card, used on the join page, the web card
// and the dashboard's live preview.
export function WalletCard({
  name,
  reward,
  stampsRequired,
  stamps = 0,
  bg,
  fg,
  accent,
  member,
  offer,
  children,
  className,
}: {
  name: string;
  reward: string;
  stampsRequired: number;
  stamps?: number;
  bg: string;
  fg: string;
  accent: string;
  member?: string | null;
  offer?: string | null;
  children?: React.ReactNode;
  /** Replaces the default size and shadow. */
  className?: string;
}) {
  const filled = Math.min(stamps, stampsRequired);
  return (
    <div
      className={`rounded-[18px] p-5 w-full mx-auto select-none ${className ?? "shadow-xl max-w-[340px]"}`}
      style={{ background: bg, color: fg }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-[17px] font-semibold leading-tight truncate">{name}</div>
        <div className="text-right shrink-0">
          <div className="text-[10px] font-semibold tracking-wide" style={{ color: accent }}>STAMPS</div>
          <div className="text-[17px] font-semibold">{filled}/{stampsRequired}</div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {Array.from({ length: stampsRequired }).map((_, i) => (
          <span
            key={i}
            className="w-7 h-7 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: accent, background: i < filled ? accent : "transparent" }}
          />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {member ? (
          <div className="min-w-0">
            <div className="text-[10px] font-semibold tracking-wide" style={{ color: accent }}>MEMBER</div>
            <div className="text-[15px] truncate">{member}</div>
          </div>
        ) : null}
        <div className="min-w-0">
          <div className="text-[10px] font-semibold tracking-wide" style={{ color: accent }}>REWARD</div>
          <div className="text-[15px] leading-snug">{reward}</div>
        </div>
      </div>
      {offer ? (
        <div className="mt-3">
          <div className="text-[10px] font-semibold tracking-wide" style={{ color: accent }}>LATEST OFFER</div>
          <div className="text-[14px] leading-snug">{offer}</div>
        </div>
      ) : null}
      {children}
    </div>
  );
}
