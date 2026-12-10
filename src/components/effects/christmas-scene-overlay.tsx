"use client";

import { cn } from "@/lib/cn";

interface SnowflakeSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  { left: "3%", size: 10, duration: "11s", delay: "0s", opacity: 0.75 },
  { left: "8%", size: 7, duration: "14s", delay: "-3s", opacity: 0.55 },
  { left: "13%", size: 12, duration: "10s", delay: "-6s", opacity: 0.8 },
  { left: "19%", size: 6, duration: "15s", delay: "-2s", opacity: 0.5 },
  { left: "24%", size: 11, duration: "12s", delay: "-8s", opacity: 0.7 },
  { left: "30%", size: 8, duration: "13s", delay: "-1s", opacity: 0.6 },
  { left: "35%", size: 13, duration: "9.5s", delay: "-5s", opacity: 0.85 },
  { left: "41%", size: 7, duration: "14.5s", delay: "-9s", opacity: 0.55 },
  { left: "47%", size: 10, duration: "11.5s", delay: "-4s", opacity: 0.75 },
  { left: "53%", size: 8, duration: "13.5s", delay: "-7s", opacity: 0.65 },
  { left: "59%", size: 12, duration: "10.5s", delay: "-2.5s", opacity: 0.8 },
  { left: "65%", size: 6, duration: "16s", delay: "-10s", opacity: 0.5 },
  { left: "71%", size: 11, duration: "11s", delay: "-4.5s", opacity: 0.75 },
  { left: "77%", size: 9, duration: "12.5s", delay: "-6.5s", opacity: 0.65 },
  { left: "83%", size: 13, duration: "9.8s", delay: "-1.5s", opacity: 0.85 },
  { left: "89%", size: 7, duration: "14s", delay: "-8.5s", opacity: 0.55 },
  { left: "94%", size: 10, duration: "11.2s", delay: "-3.5s", opacity: 0.75 },
  { left: "98%", size: 8, duration: "13s", delay: "-5.5s", opacity: 0.6 },
];

/**
 * Gentle falling snow layer rendered across the viewport whenever a Christmas theme is active.
 */
export function ChristmasSnowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className="christmas-snowflake absolute -top-6 select-none text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.85)]"
          style={{
            left: flake.left,
            fontSize: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

/**
 * Festive Christmas centerpiece featuring a glowing Christmas tree in the center,
 * flanking snowy pine trees, twinkling baubles, golden bells, gift boxes, and snowdrifts.
 */
export function ChristmasCenterpiece({
  bannerText,
  compact = false,
  className,
}: {
  bannerText?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border-b border-line bg-gradient-to-b from-[#0b2a1e] via-[#123828] to-[#0a2218] text-white",
        compact ? "rounded-xl px-3 py-3" : "px-4 py-5 sm:py-7",
        className
      )}
    >
      {/* Subtle snowy night glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(250,204,21,0.22),transparent_55%),radial-gradient(circle_at_15%_80%,rgba(220,38,38,0.22),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(220,38,38,0.22),transparent_45%)]"
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Centered Christmas Trees, Golden Bells, Baubles, Gifts & Snow Scene */}
        <svg
          viewBox="0 0 640 190"
          role="img"
          aria-label="Festive Christmas tree centerpiece with twinkling baubles, golden bells, wrapped gifts, and snow"
          className={cn(
            "w-full drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]",
            compact ? "max-w-[280px]" : "max-w-[540px]"
          )}
        >
          <defs>
            <linearGradient id="xmas-tree-main" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="55%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
            <linearGradient id="xmas-tree-side" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#0f3d23" />
            </linearGradient>
            <linearGradient id="xmas-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <linearGradient id="xmas-snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
          </defs>

          {/* Falling snow dots inside the illustration */}
          {[
            [45, 24, 2.2],
            [95, 52, 1.8],
            [140, 18, 2.5],
            [210, 34, 2],
            [260, 20, 1.8],
            [380, 22, 2.4],
            [435, 38, 1.8],
            [505, 19, 2.2],
            [560, 46, 2.5],
            [600, 26, 2],
          ].map(([cx, cy, r], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="#ffffff"
              opacity={0.85}
              className="christmas-twinkle"
            />
          ))}

          {/* Left Golden Bells */}
          <g transform="translate(88, 26)">
            <path d="M18 14 C10 14 6 24 4 36 L32 36 C30 24 26 14 18 14 Z" fill="url(#xmas-gold)" />
            <circle cx="18" cy="39" r="3.5" fill="#fef08a" />
            <path d="M18 10 C12 4 6 8 10 14 C14 14 18 12 18 10 Z" fill="#dc2626" />
            <path d="M18 10 C24 4 30 8 26 14 C22 14 18 12 18 10 Z" fill="#dc2626" />
            <circle cx="18" cy="11" r="3" fill="#ef4444" />
          </g>

          {/* Right Golden Bells */}
          <g transform="translate(516, 26)">
            <path d="M18 14 C10 14 6 24 4 36 L32 36 C30 24 26 14 18 14 Z" fill="url(#xmas-gold)" />
            <circle cx="18" cy="39" r="3.5" fill="#fef08a" />
            <path d="M18 10 C12 4 6 8 10 14 C14 14 18 12 18 10 Z" fill="#dc2626" />
            <path d="M18 10 C24 4 30 8 26 14 C22 14 18 12 18 10 Z" fill="#dc2626" />
            <circle cx="18" cy="11" r="3" fill="#ef4444" />
          </g>

          {/* Left Flanking Pine Tree */}
          <g transform="translate(150, 56)">
            <rect x="34" y="96" width="12" height="22" rx="2" fill="#78350f" />
            <polygon points="40,12 14,52 66,52" fill="url(#xmas-tree-side)" />
            <polygon points="40,36 8,78 72,78" fill="url(#xmas-tree-side)" />
            <polygon points="40,60 2,102 78,102" fill="url(#xmas-tree-side)" />
            <circle cx="32" cy="54" r="3.2" fill="#facc15" className="christmas-twinkle" />
            <circle cx="50" cy="70" r="3.2" fill="#ef4444" className="christmas-twinkle" />
            <circle cx="28" cy="88" r="3.2" fill="#38bdf8" className="christmas-twinkle" />
            <circle cx="54" cy="92" r="3.2" fill="#facc15" className="christmas-twinkle" />
          </g>

          {/* Right Flanking Pine Tree */}
          <g transform="translate(410, 56)">
            <rect x="34" y="96" width="12" height="22" rx="2" fill="#78350f" />
            <polygon points="40,12 14,52 66,52" fill="url(#xmas-tree-side)" />
            <polygon points="40,36 8,78 72,78" fill="url(#xmas-tree-side)" />
            <polygon points="40,60 2,102 78,102" fill="url(#xmas-tree-side)" />
            <circle cx="48" cy="54" r="3.2" fill="#ef4444" className="christmas-twinkle" />
            <circle cx="30" cy="72" r="3.2" fill="#facc15" className="christmas-twinkle" />
            <circle cx="52" cy="88" r="3.2" fill="#38bdf8" className="christmas-twinkle" />
            <circle cx="26" cy="92" r="3.2" fill="#facc15" className="christmas-twinkle" />
          </g>

          {/* Center Hero Christmas Tree */}
          <g transform="translate(245, 10)">
            {/* Trunk */}
            <rect x="65" y="138" width="20" height="28" rx="3" fill="#78350f" />
            {/* Layered Evergreen Tiers */}
            <polygon points="75,24 38,70 112,70" fill="url(#xmas-tree-main)" />
            <polygon points="75,52 26,104 124,104" fill="url(#xmas-tree-main)" />
            <polygon points="75,82 14,142 136,142" fill="url(#xmas-tree-main)" />

            {/* Golden Garland Ribbons */}
            <path
              d="M48 64 Q75 78 102 64"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M34 98 Q75 114 116 98"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M24 132 Q75 148 126 132"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Glowing Star Topper */}
            <polygon
              points="75,4 79.5,14 90,15 82,22 84.5,32 75,26.5 65.5,32 68,22 60,15 70.5,14"
              fill="url(#xmas-gold)"
              className="christmas-twinkle"
            />

            {/* Twinkling Christmas Baubles / Ornaments */}
            <circle cx="62" cy="56" r="4.5" fill="#ef4444" className="christmas-twinkle" />
            <circle cx="88" cy="58" r="4.5" fill="#facc15" className="christmas-twinkle" />
            <circle cx="52" cy="88" r="5" fill="#38bdf8" className="christmas-twinkle" />
            <circle cx="76" cy="82" r="5" fill="#ef4444" className="christmas-twinkle" />
            <circle cx="100" cy="90" r="5" fill="#facc15" className="christmas-twinkle" />
            <circle cx="42" cy="122" r="5.2" fill="#facc15" className="christmas-twinkle" />
            <circle cx="66" cy="116" r="5.2" fill="#ef4444" className="christmas-twinkle" />
            <circle cx="92" cy="120" r="5.2" fill="#38bdf8" className="christmas-twinkle" />
            <circle cx="112" cy="124" r="5.2" fill="#ef4444" className="christmas-twinkle" />

            {/* Wrapped Gift Boxes under the tree */}
            <g transform="translate(26, 142)">
              <rect x="0" y="0" width="24" height="20" rx="2" fill="#dc2626" />
              <rect x="10" y="0" width="4" height="20" fill="#fde047" />
              <rect x="0" y="8" width="24" height="4" fill="#fde047" />
            </g>
            <g transform="translate(100, 144)">
              <rect x="0" y="0" width="26" height="18" rx="2" fill="#2563eb" />
              <rect x="11" y="0" width="4" height="18" fill="#facc15" />
              <rect x="0" y="7" width="26" height="4" fill="#facc15" />
            </g>
          </g>

          {/* Soft Snowdrifts along the bottom */}
          <path
            d="M0 172 Q120 152 240 168 T480 166 T640 170 L640 190 L0 190 Z"
            fill="url(#xmas-snow)"
          />
        </svg>

        {!compact ? (
          <p className="mt-2 font-display text-sm font-semibold tracking-wide text-amber-200 sm:text-base">
            {bannerText || "Merry Christmas & Warm Holiday Wishes"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
