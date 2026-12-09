"use client";

import { useEffect, useRef } from "react";
import {
  createLightningEngine,
  prefersReducedMotion,
} from "@/components/effects/lightning-engine";
import { useThemeConfig } from "@/components/providers/theme-provider";

const TRAIL_INTERVAL_MS = 45;

/**
 * Site-wide effect layer: every click/tap cracks a small lightning bolt with
 * sparks at that point, and desktop mouse movement leaves a faint spark trail.
 * Controlled live by the owner's Themes & Templates toggle in Convex Site Settings.
 */
export function GlobalThunderLayer() {
  const theme = useThemeConfig();
  const isEnabled = Boolean(
    theme.thunderEffects?.enabled && theme.thunderEffects?.globalSparks
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;

    const engine = createLightningEngine(canvas);
    let lastTrail = 0;

    const onClick = (event: MouseEvent) => {
      // Photo reveals draw their own bigger strike
      const target = event.target as HTMLElement | null;
      if (target?.closest(".thunder-reveal")) return;
      engine.strike(event.clientX, event.clientY, {
        fromX: event.clientX + (Math.random() - 0.5) * 90,
        fromY: event.clientY - (90 + Math.random() * 60),
        scale: 0.65,
        sparkCount: 16,
        branches: 2,
        flash: false,
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastTrail < TRAIL_INTERVAL_MS) return;
      lastTrail = now;
      engine.emit(event.clientX, event.clientY, 1, 0.45);
    };

    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onPointerMove);
      engine.destroy();
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
