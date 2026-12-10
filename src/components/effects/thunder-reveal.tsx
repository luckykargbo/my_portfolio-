"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import {
  createLightningEngine,
  prefersReducedMotion,
  type LightningEngine,
} from "@/components/effects/lightning-engine";
import {
  HologramHacker,
  HologramRobot,
  HologramSkull,
} from "@/components/effects/hologram-figures";

export type ThunderVariant = "skull" | "robot" | "hacker";

interface ThunderRevealProps {
  children: ReactNode;
  variant?: ThunderVariant;
  className?: string;
}

const TAP_REVEAL_MS = 2200;

/** Picks a stable skull/robot variant from any string id. */
export function variantFromId(id: string): ThunderVariant {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(hash) % 2 === 0 ? "skull" : "robot";
}

/**
 * Wraps a photo (or media slot) so hovering with a mouse or tapping on touch
 * screens cracks lightning across it, bursts sparks, and reveals a glowing
 * hologram skull or robot over the photo.
 */
export function ThunderReveal({ children, variant = "skull", className }: ThunderRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<LightningEngine | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    engineRef.current = createLightningEngine(canvas);
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const strikeAt = useCallback((clientX: number, clientY: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    if (!prefersReducedMotion()) {
      const rect = wrap.getBoundingClientRect();
      const scale = Math.min(1.3, Math.max(0.7, rect.width / 420));
      engineRef.current?.strike(clientX - rect.left, clientY - rect.top, {
        scale,
        sparkCount: 30,
        branches: 4,
      });

      wrap.classList.remove("thunder-shake");
      void wrap.offsetWidth;
      wrap.classList.add("thunder-shake");
    }
  }, []);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    setActive(true);
    strikeAt(event.clientX, event.clientY);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    setActive(false);
  };

  // Click fires on a real tap (not while scrolling), so touch users get the effect too
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    setActive(true);
    strikeAt(event.clientX, event.clientY);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      const hovering = wrapRef.current?.matches(":hover") ?? false;
      if (!hovering) setActive(false);
    }, TAP_REVEAL_MS);
  };

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setActive(true);
    strikeAt(event.clientX, event.clientY);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      const hovering = wrapRef.current?.matches(":hover") ?? false;
      if (!hovering) setActive(false);
    }, TAP_REVEAL_MS);
  };

  const Figure =
    variant === "hacker"
      ? HologramHacker
      : variant === "robot"
        ? HologramRobot
        : HologramSkull;

  return (
    <div
      ref={wrapRef}
      data-thunder-active={active ? "true" : "false"}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        "thunder-reveal relative cursor-crosshair select-none [-webkit-touch-callout:none]",
        className
      )}
    >
      <div
        className={cn(
          "h-full w-full transition-[filter,transform] duration-300",
          active && "scale-[1.03] brightness-75 contrast-125 saturate-50"
        )}
      >
        {children}
      </div>

      {/* Transparent shield over the image so right-click and mobile long-press never hit the raw <img> */}
      <div
        aria-hidden="true"
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        className="absolute inset-0 z-[5] select-none [-webkit-touch-callout:none]"
      />

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-10 transition-opacity duration-200",
          active ? "opacity-100" : "opacity-0"
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.22),rgba(2,6,23,0.62)_72%)]" />
        <div className="holo-scanlines absolute inset-0" />
        {active ? (
          <div className="holo-figure absolute inset-0 flex items-center justify-center">
            <Figure className="h-[58%] w-auto text-cyan-300 drop-shadow-[0_0_14px_rgba(34,211,238,0.95)]" />
          </div>
        ) : null}
        <span className="absolute bottom-3 left-3 rounded-md bg-slate-950/75 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200">
          {variant === "hacker"
            ? "// hacker.terminal active"
            : variant === "robot"
              ? "// robot.sys online"
              : "// skull.exe unlocked"}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
    </div>
  );
}
