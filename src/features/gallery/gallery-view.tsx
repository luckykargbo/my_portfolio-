"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowRight, Images } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { SEED_ALBUMS } from "@/data/portfolio-seed";
import type { AlbumSummary } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { YouTubeWatchSection } from "@/components/shared/youtube-watch-section";
import { buildMediaSlot } from "@/features/shared/public-helpers";

/**
 * Photography & Media Gallery page displaying owner-created albums and categories.
 */
export function GalleryView({
  albums = SEED_ALBUMS,
  itemCounts,
}: {
  albums?: AlbumSummary[];
  itemCounts?: Record<string, number>;
}) {
  const categories = [
    "All",
    ...Array.from(new Set(albums.map((album) => album.categoryLabel))),
  ];
  const [selectedCategory, setSelectedCategory] = useState("All");

  const visibleAlbums = albums.filter((album) =>
    selectedCategory === "All"
      ? true
      : album.categoryLabel === selectedCategory
  );

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-12">
        <header className="space-y-4">
          <Badge variant="accent">Photography &amp; Media</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Albums, Working Moments &amp; Appearances
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            Organize unlimited albums, upload photos and promotional videos,
            reorder frames, and reassign covers or homepage images directly from
            your CMS.
          </p>
        </header>

        <div
          role="group"
          aria-label="Filter gallery albums by category"
          className="flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-canvas text-muted hover:bg-surface hover:text-ink"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleAlbums.map((album) => {
            const cover = album.items[0];
            return (
              <Card
                key={album.slug}
                className="flex flex-col justify-between gap-4 p-4 transition-shadow hover:shadow-[var(--shadow-card)]"
              >
                <div className="space-y-4">
                  {cover ? (
                    <MediaSlot item={cover} />
                  ) : (
                    <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface p-6 text-center">
                      <Images className="h-6 w-6 text-muted" aria-hidden="true" />
                      <p className="mt-2 text-xs font-medium text-muted">
                        Album ready for CMS photo &amp; video uploads
                      </p>
                    </div>
                  )}
                  <div className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                        {album.categoryLabel}
                      </span>
                      <span className="text-xs text-muted">
                        {itemCounts?.[album.slug] ?? album.items.length}{" "}
                        {(itemCounts?.[album.slug] ?? album.items.length) === 1
                          ? "item"
                          : "items"}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      {album.title}
                    </h2>
                    <p className="text-sm text-muted">{album.description}</p>
                  </div>
                </div>

                <div className="px-1 pb-1">
                  <Link
                    href={`/gallery/${album.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  >
                    Open album
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        <YouTubeWatchSection compact />
      </Container>
    </div>
  );
}

function ConnectedGalleryView() {
  const rows = useQuery(api.albums.listPublishedAlbums);

  const albums: AlbumSummary[] =
    rows && rows.length > 0
      ? rows.map((a) => ({
          slug: a.slug,
          title: a.title,
          description: a.description,
          categoryLabel: a.categoryLabel,
          status: "published",
          sortOrder: a.sortOrder,
          items: a.coverUrl
            ? [
                {
                  ...buildMediaSlot(
                    `cover-${a._id}`,
                    a.title,
                    a.coverAlt,
                    a.description,
                    a.categoryLabel,
                    "4/3"
                  ),
                  url: a.coverUrl,
                },
              ]
            : [],
        }))
      : SEED_ALBUMS;

  const itemCounts: Record<string, number> | undefined =
    rows && rows.length > 0
      ? Object.fromEntries(rows.map((a) => [a.slug, a.itemCount]))
      : undefined;

  return <GalleryView albums={albums} itemCounts={itemCounts} />;
}

export function DynamicGalleryView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedGalleryView />;
  }
  return <GalleryView />;
}
