"use client";

import { Camera } from "lucide-react";
import type { MediaSlotItem } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { ThunderReveal, variantFromId } from "@/components/effects/thunder-reveal";
import { useThemeConfig } from "@/components/providers/theme-provider";

interface MediaSlotProps {
  item: MediaSlotItem;
  imageUrl?: string;
  className?: string;
}

const ASPECT_CLASSES = {
  "4/5": "aspect-[4/5]",
  "16/10": "aspect-[16/10]",
  "4/3": "aspect-[4/3]",
} as const;

/**
 * Renders an uploaded/published photograph or video when available, or a clean
 * editorial media slot clearly describing the assigned photo until wired to storage.
 */
export function MediaSlot({ item, imageUrl, className }: MediaSlotProps) {
  const theme = useThemeConfig();
  const thunderEnabled = theme.thunderEffects?.enabled ?? true;
  const figureMode = theme.thunderEffects?.figureMode ?? "auto";
  const resolvedVariant =
    figureMode === "auto" ? variantFromId(item.id) : figureMode;

  const aspectClass = ASPECT_CLASSES[item.aspectRatio ?? "4/3"];
  const resolvedUrl = imageUrl ?? item.url ?? undefined;

  if (resolvedUrl && item.mediaType === "video") {
    return (
      <figure
        className={cn(
          "overflow-hidden rounded-2xl border border-line bg-surface",
          className
        )}
      >
        <div className={cn("relative w-full overflow-hidden bg-ink/5", aspectClass)}>
          <video
            src={resolvedUrl}
            controls
            preload="metadata"
            aria-label={item.altText}
            className="h-full w-full object-cover"
          />
        </div>
        {item.caption ? (
          <figcaption className="border-t border-line bg-canvas px-4 py-3 text-xs text-muted">
            {item.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (resolvedUrl) {
    const imgElement = (
      /* Native img keeps dynamic Convex Storage URLs flexible without domain lock-in */
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={resolvedUrl}
        alt={item.altText}
        loading="lazy"
        draggable={false}
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        className="pointer-events-none h-full w-full select-none object-cover [-webkit-touch-callout:none]"
      />
    );

    return (
      <figure
        className={cn(
          "overflow-hidden rounded-2xl border border-line bg-surface",
          className
        )}
      >
        {thunderEnabled ? (
          <ThunderReveal
            variant={resolvedVariant}
            className={cn("w-full overflow-hidden", aspectClass)}
          >
            {imgElement}
          </ThunderReveal>
        ) : (
          <div className={cn("relative w-full overflow-hidden", aspectClass)}>
            {imgElement}
          </div>
        )}
        {item.caption ? (
          <figcaption className="border-t border-line bg-canvas px-4 py-3 text-xs text-muted">
            {item.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const placeholderBody = (
    <div
      role="img"
      aria-label={item.altText}
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-line bg-canvas px-6 py-8 text-center",
        aspectClass
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Camera className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent">
        {item.slotLabel}
      </p>
      <p className="mt-1.5 font-display text-sm font-semibold text-ink">
        {item.title}
      </p>
      <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
        {item.caption}
      </p>
    </div>
  );

  return (
    <figure
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-surface/80 p-3 shadow-[var(--shadow-soft)]",
        className
      )}
    >
      {thunderEnabled ? (
        <ThunderReveal
          variant={resolvedVariant}
          className="overflow-hidden rounded-xl"
        >
          {placeholderBody}
        </ThunderReveal>
      ) : (
        placeholderBody
      )}
    </figure>
  );
}
