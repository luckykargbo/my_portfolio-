"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { AlbumSummary } from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { buildMediaSlot } from "@/features/shared/public-helpers";

interface AlbumDetailViewProps {
  album: AlbumSummary;
}

/**
 * Album detail page with responsive media grid and keyboard-accessible lightbox
 * supporting Escape, ArrowLeft, and ArrowRight controls.
 */
export function AlbumDetailView({ album }: AlbumDetailViewProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const itemCount = album.items.length;

  useEffect(() => {
    if (activeIndex === null || itemCount === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % itemCount
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + itemCount) % itemCount
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, itemCount]);

  const activeItem =
    activeIndex !== null ? album.items[activeIndex] ?? null : null;

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-10">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to gallery
        </Link>

        <header className="space-y-3">
          <Badge variant="accent">{album.categoryLabel}</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {album.title}
          </h1>
          <p className="max-w-2xl text-base text-muted">{album.description}</p>
        </header>

        {album.items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {album.items.map((item, index) => (
              <div key={item.id} className="space-y-2">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="block w-full rounded-2xl text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  aria-label={`Open ${item.title} in lightbox`}
                >
                  <MediaSlot item={item} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center py-16 text-center">
            <Images className="h-8 w-8 text-muted" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-ink">
              No media published in this album yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted">
              Upload photos or videos with captions and alt text in the
              Photography &amp; Albums CMS module.
            </p>
          </Card>
        )}

        {activeItem ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Media lightbox: ${activeItem.title}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs"
          >
            <div className="relative w-full max-w-2xl rounded-2xl border border-line bg-canvas p-5 shadow-xl sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {activeItem.slotLabel}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {activeItem.title}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close lightbox"
                  onClick={() => setActiveIndex(null)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-surface"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <MediaSlot item={activeItem} />

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label="Previous item"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + itemCount) % itemCount
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <span className="text-xs text-muted">
                  {(activeIndex ?? 0) + 1} of {itemCount}
                </span>
                <button
                  type="button"
                  aria-label="Next item"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % itemCount
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </Container>
    </div>
  );
}

function ConnectedAlbumDetailView({
  slug,
  fallbackAlbum,
}: {
  slug: string;
  fallbackAlbum?: AlbumSummary;
}) {
  const live = useQuery(api.albums.getPublishedAlbumBySlug, { slug });

  if (live === undefined && !fallbackAlbum) {
    return (
      <Container className="py-20">
        <p className="text-sm text-muted">Loading album...</p>
      </Container>
    );
  }

  if (live) {
    return (
      <AlbumDetailView
        album={{
          slug: live.slug,
          title: live.title,
          description: live.description,
          categoryLabel: live.categoryLabel,
          status: live.status,
          sortOrder: live.sortOrder,
          items: live.items.map((item) => ({
            ...buildMediaSlot(
              item._id,
              item.title,
              item.altText,
              item.caption,
              live.categoryLabel,
              "4/3"
            ),
            mediaType: item.type === "video" ? "video" : "image",
            url: item.url,
          })),
        }}
      />
    );
  }

  if (fallbackAlbum) {
    return <AlbumDetailView album={fallbackAlbum} />;
  }

  return (
    <Container className="py-20 space-y-4">
      <h1 className="font-display text-2xl font-bold text-ink">
        Album Not Found
      </h1>
      <Link href="/gallery" className="text-sm font-medium text-accent hover:underline">
        ← Back to gallery
      </Link>
    </Container>
  );
}

export function DynamicAlbumDetailView({
  slug,
  fallbackAlbum,
}: {
  slug: string;
  fallbackAlbum?: AlbumSummary;
}) {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return (
      <ConnectedAlbumDetailView slug={slug} fallbackAlbum={fallbackAlbum} />
    );
  }
  return fallbackAlbum ? <AlbumDetailView album={fallbackAlbum} /> : null;
}
