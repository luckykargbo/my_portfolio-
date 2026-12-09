"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/components/effects/lightning-engine";

interface CursorSpec {
  label: string;
  color: string;
  angle: number;
  radius: number;
  delay: string;
}

const ORBIT_CURSORS: CursorSpec[] = [
  { label: "Layout", color: "#FF2D2D", angle: 12, radius: 112, delay: "0s" },
  { label: "Design", color: "#F59E0B", angle: 48, radius: 136, delay: "0.2s" },
  { label: "Copy", color: "#22C55E", angle: 86, radius: 108, delay: "0.4s" },
  { label: "Motion", color: "#38BDF8", angle: 124, radius: 142, delay: "0.1s" },
  { label: "Code", color: "#A855F7", angle: 162, radius: 118, delay: "0.35s" },
  { label: "3D", color: "#EC4899", angle: 198, radius: 134, delay: "0.5s" },
  { label: "Ship", color: "#F97316", angle: 236, radius: 114, delay: "0.15s" },
  { label: "QA", color: "#14B8A6", angle: 274, radius: 138, delay: "0.45s" },
  { label: "Styling", color: "#EAB308", angle: 312, radius: 116, delay: "0.25s" },
  { label: "Deploy", color: "#FB7185", angle: 344, radius: 130, delay: "0.6s" },
];

export function AgentCursorPointer({
  label,
  color,
  className,
}: {
  label: string;
  color: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-flex items-start gap-1 select-none",
        className
      )}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill={color}
        className="shrink-0 drop-shadow-[0_0_8px_rgba(0,0,0,0.65)]"
      >
        <path d="M1 1l5.2 13.5 2.1-4.8 4.8-2.1L1 1z" />
      </svg>
      <span
        style={{ backgroundColor: color }}
        className="mt-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-slate-950 shadow-md"
      >
        {label}
      </span>
    </div>
  );
}

/**
 * Optional 2.1s "Agentic Build" intro splash showing the glowing monogram badge
 * surrounded by orbiting multiplayer AI cursors, then dismissing cleanly.
 */
export function AgenticIntroOverlay({
  initials,
  open,
  onDone,
}: {
  initials: string;
  open: boolean;
  onDone: () => void;
}) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (prefersReducedMotion()) {
      const immediate = window.setTimeout(onDone, 0);
      return () => window.clearTimeout(immediate);
    }

    const fadeTimer = window.setTimeout(() => setFading(true), 1750);
    const doneTimer = window.setTimeout(() => {
      setFading(false);
      onDone();
    }, 2250);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [open, onDone]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-label="Assembling Agentic Build Portfolio"
      onClick={onDone}
      className={cn(
        "fixed inset-0 z-[70] flex cursor-pointer flex-col items-center justify-center bg-[#060608]/95 backdrop-blur-md transition-opacity duration-500",
        fading ? "opacity-0" : "opacity-100"
      )}
    >
      <div className="relative flex h-80 w-80 items-center justify-center">
        <div className="agentic-pulse-ring absolute h-40 w-40 rounded-full bg-[#FF2D2D]/25 blur-2xl" />
        <div className="agentic-orbit-ring absolute inset-0">
          {ORBIT_CURSORS.map((cursor) => {
            const rad = (cursor.angle * Math.PI) / 180;
            const x = Math.cos(rad) * cursor.radius;
            const y = Math.sin(rad) * cursor.radius;
            return (
              <div
                key={cursor.label}
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  animationDelay: cursor.delay,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <AgentCursorPointer label={cursor.label} color={cursor.color} />
              </div>
            );
          })}
        </div>

        <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-[#FF2D2D] font-display text-2xl font-black tracking-tight text-white shadow-[0_0_45px_rgba(255,45,45,0.75)]">
          {initials}
        </div>
      </div>

      <p className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-[#FF2D2D]" aria-hidden="true" />
        Agentic Build · Assembling Portfolio
      </p>
      <p className="mt-1.5 text-[11px] text-slate-500">Tap anywhere to skip</p>
    </div>
  );
}

/**
 * Figma-style wireframe frame with colored AI agent cursor tag and dimension badge.
 * Always keeps children at opacity 1 so content is never stuck hidden.
 */
export function AgenticWireframeBox({
  agentLabel,
  agentColor = "#FF2D2D",
  dimensionLabel,
  children,
  className,
}: {
  agentLabel: string;
  agentColor?: string;
  dimensionLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5 transition-colors hover:border-[#FF2D2D]/50 sm:p-7",
        className
      )}
    >
      <div className="agentic-cursor-float absolute -top-3.5 right-4 z-10">
        <AgentCursorPointer label={agentLabel} color={agentColor} />
      </div>

      {children}

      {dimensionLabel ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2.5 left-4 rounded bg-[#1E293B] px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-300"
        >
          {dimensionLabel}
        </span>
      ) : null}
    </div>
  );
}
