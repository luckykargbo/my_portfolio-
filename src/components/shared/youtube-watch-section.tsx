"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { ExternalLink, Play, Video } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import {
  DEFAULT_YOUTUBE_VIDEOS,
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  parseYouTubeVideosFromSettings,
  type YouTubeVideoItem,
} from "@/lib/youtube";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/shared/section-heading";

function YouTubeVideoCard({ video }: { video: YouTubeVideoItem }) {
  const [playing, setPlaying] = useState(false);
  const videoId = extractYouTubeVideoId(video.url);
  if (!videoId) return null;

  const isShort = Boolean(video.isShort);
  const watchUrl = getYouTubeWatchUrl(videoId, isShort);
  const embedUrl = getYouTubeEmbedUrl(videoId, true);
  const thumbnailUrl = getYouTubeThumbnailUrl(videoId);

  return (
    <Card className="flex flex-col justify-between gap-4 p-4">
      <div className="space-y-4">
        <div
          className={cn(
            "relative mx-auto w-full overflow-hidden rounded-xl border border-line bg-slate-950",
            isShort ? "aspect-[9/16] max-w-[300px]" : "aspect-video"
          )}
        >
          {playing ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${video.title} from YouTube`}
              className="group relative flex h-full w-full items-center justify-center overflow-hidden text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbnailUrl}
                alt={video.title}
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
              <span className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
              </span>
              <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                <Video className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                {isShort ? "YouTube Short" : "Watch Here"}
              </span>
            </button>
          )}
        </div>

        <div className="space-y-1.5 px-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">
              {video.title}
            </h3>
            {isShort ? <Badge variant="neutral">Shorts</Badge> : null}
          </div>
          {video.description ? (
            <p className="text-sm text-muted">{video.description}</p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-1 pt-3">
        {!playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Play inline
          </button>
        ) : (
          <span className="text-xs font-medium text-muted">Playing from YouTube</span>
        )}
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
        >
          Watch on YouTube
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}

function YouTubeWatchContent({
  videos,
  compact = false,
}: {
  videos: YouTubeVideoItem[];
  compact?: boolean;
}) {
  const visibleVideos = videos.filter(
    (v) => v.visible && extractYouTubeVideoId(v.url) !== null
  );

  if (visibleVideos.length === 0) return null;

  const gridClass =
    visibleVideos.length === 1
      ? "mt-8 grid max-w-md gap-6"
      : visibleVideos.length === 2
        ? "mt-8 grid gap-6 md:grid-cols-2"
        : "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3";

  if (compact) {
    return (
      <section className="space-y-4 border-t border-line pt-12">
        <SectionHeading
          eyebrow="Watch from YouTube"
          title="Featured Videos & Shorts"
          description="Stream embedded YouTube videos and Shorts directly on the portfolio, managed from Site Settings."
        />
        <div className={gridClass}>
          {visibleVideos.map((video) => (
            <YouTubeVideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-line py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Watch from YouTube"
          title="Featured Videos & Shorts"
          description="Watch directly on the site or open on YouTube. Add or remove videos anytime from your Owner CMS."
        />
        <div className={gridClass}>
          {visibleVideos.map((video) => (
            <YouTubeVideoCard key={video.id} video={video} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function ConnectedYouTubeWatchSection({ compact }: { compact?: boolean }) {
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const videos = parseYouTubeVideosFromSettings(settings);
  return <YouTubeWatchContent videos={videos} compact={compact} />;
}

export function YouTubeWatchSection({ compact = false }: { compact?: boolean }) {
  const { isConvexConfigured } = useBackendStatus();

  if (isConvexConfigured) {
    return <ConnectedYouTubeWatchSection compact={compact} />;
  }

  return <YouTubeWatchContent videos={DEFAULT_YOUTUBE_VIDEOS} compact={compact} />;
}
