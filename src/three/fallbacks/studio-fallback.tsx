"use client";

import { Box } from "lucide-react";
import type { DisciplineItem, DisciplineSlug } from "@/types/portfolio";
import { cn } from "@/lib/cn";

interface StudioFallbackProps {
  disciplines: DisciplineItem[];
  selectedSlug: DisciplineSlug | null;
  onSelect: (slug: DisciplineSlug) => void;
  reason?: string;
}

/**
 * Accessible HTML/DOM fallback displayed when WebGL is unavailable or loading.
 */
export function StudioFallback({
  disciplines,
  selectedSlug,
  onSelect,
  reason = "Interactive HTML Studio View",
}: StudioFallbackProps) {
  return (
    <div className="flex h-full min-h-[320px] flex-col justify-between rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
          <Box className="h-4 w-4" aria-hidden="true" />
          {reason}
        </span>
      </div>

      <div className="my-6 grid gap-3 sm:grid-cols-2">
        {disciplines.map((discipline) => {
          const active = selectedSlug === discipline.slug;
          return (
            <button
              key={discipline.slug}
              type="button"
              onClick={() => onSelect(discipline.slug)}
              aria-pressed={active}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                active
                  ? "border-accent bg-accent-soft text-ink"
                  : "border-line bg-canvas text-ink hover:bg-surface"
              )}
            >
              <p className="font-display text-sm font-semibold">
                {discipline.name}
              </p>
              <p className="mt-1 text-xs text-muted">{discipline.summary}</p>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted">
        Select any discipline card to inspect focus areas, technologies, and
        related builds.
      </p>
    </div>
  );
}
