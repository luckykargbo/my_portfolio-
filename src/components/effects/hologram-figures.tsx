interface FigureProps {
  className?: string;
}

/** Cyber hologram skull drawn as glowing line art with a lightning crack. */
export function HologramSkull({ className }: FigureProps) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M60 8C30 8 12 30 12 58c0 18 8 30 18 36v18c0 4 3 6 6 6h48c3 0 6-2 6-6V94c10-6 18-18 18-36C108 30 90 8 60 8Z" />
      <path d="M60 8 55 24l9 7-7 13 5 8" strokeWidth={1.6} opacity={0.85} />
      <ellipse className="holo-eye" cx="40" cy="62" rx="13" ry="15" fill="currentColor" fillOpacity={0.55} />
      <ellipse className="holo-eye" cx="80" cy="62" rx="13" ry="15" fill="currentColor" fillOpacity={0.55} />
      <path d="M60 76 53 92h14Z" fill="currentColor" fillOpacity={0.35} />
      <path d="M38 104h44M44 104v14M52 104v14M60 104v14M68 104v14M76 104v14" strokeWidth={1.8} />
    </svg>
  );
}

/** Cyber hologram robot head and torso drawn as glowing line art. */
export function HologramRobot({ className }: FigureProps) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M60 8v12" />
      <circle className="holo-eye" cx="60" cy="7" r="4" fill="currentColor" />
      <rect x="22" y="20" width="76" height="62" rx="12" />
      <rect x="12" y="40" width="10" height="22" rx="3" />
      <rect x="98" y="40" width="10" height="22" rx="3" />
      <circle className="holo-eye" cx="44" cy="47" r="9" fill="currentColor" fillOpacity={0.6} />
      <circle className="holo-eye" cx="76" cy="47" r="9" fill="currentColor" fillOpacity={0.6} />
      <rect x="40" y="64" width="40" height="9" rx="2" />
      <path d="M48 64v9M56 64v9M64 64v9M72 64v9" strokeWidth={1.4} />
      <rect x="48" y="82" width="24" height="10" />
      <rect x="26" y="92" width="68" height="40" rx="10" />
      <circle className="holo-eye" cx="60" cy="112" r="8" fill="currentColor" fillOpacity={0.45} />
      <path d="M36 104h10M36 112h10M74 104h10M74 112h10" strokeWidth={1.6} />
    </svg>
  );
}

/** Cyber hologram hooded hacker seated behind a glowing laptop. */
export function HologramHacker({ className }: FigureProps) {
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Hood & head */}
      <path d="M70 12C48 12 36 28 34 54l10 18h52l10-18C104 28 92 12 70 12Z" />
      <path d="M48 48c4-14 14-22 22-22s18 8 22 22" strokeWidth={1.6} opacity={0.85} />
      {/* Glowing visor eyes */}
      <path className="holo-eye" d="M54 46h11M75 46h11" strokeWidth={3} />
      {/* Shoulders */}
      <path d="M24 96c4-16 18-24 46-24s42 8 46 24" />
      {/* Open laptop screen & base */}
      <rect x="30" y="76" width="80" height="44" rx="6" fill="currentColor" fillOpacity={0.12} />
      <path d="M46 92l8 6-8 6M62 104h22" strokeWidth={2.2} />
      <path d="M18 124h104l-6 6H24l-6-6Z" fill="currentColor" fillOpacity={0.25} />
    </svg>
  );
}
