// LocalBoost mark: a stamp card with one punched stamp. Drawn in SVG so it
// stays sharp everywhere and follows the text color.
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="8" fill="currentColor" />
      <circle cx="11" cy="16" r="4.2" fill="#e0402a" />
      <circle cx="21" cy="16" r="4.2" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="2.2 2" />
    </svg>
  );
}

export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark size={size} />
      <span className="font-semibold tracking-[-0.02em]" style={{ fontSize: size * 0.68 }}>
        localboost
      </span>
    </span>
  );
}
