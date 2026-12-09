export interface YouTubeVideoItem {
  id: string;
  title: string;
  url: string;
  description?: string;
  isShort?: boolean;
  visible: boolean;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a validated 11-character YouTube video ID from standard watch,
 * Shorts, share (youtu.be), or embed URLs. Returns null for invalid URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const watchId = parsed.searchParams.get("v");
      if (watchId && YOUTUBE_ID_REGEX.test(watchId)) {
        return watchId;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live")
      ) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isYouTubeShortUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.pathname.toLowerCase().includes("/shorts/");
  } catch {
    return false;
  }
}

export function getYouTubeEmbedUrl(videoId: string, autoplay = false): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    ...(autoplay ? { autoplay: "1" } : {}),
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function getYouTubeWatchUrl(videoId: string, isShort = false): string {
  return isShort
    ? `https://www.youtube.com/shorts/${videoId}`
    : `https://www.youtube.com/watch?v=${videoId}`;
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export const DEFAULT_YOUTUBE_VIDEOS: YouTubeVideoItem[] = [];

export function parseYouTubeVideosFromSettings(
  settings:
    | Array<{
        key: string;
        stringValue?: string;
      }>
    | undefined
): YouTubeVideoItem[] {
  const row = settings?.find((s) => s.key === "youtube_videos");
  if (!row?.stringValue) return DEFAULT_YOUTUBE_VIDEOS;

  try {
    const parsed = JSON.parse(row.stringValue);
    if (!Array.isArray(parsed)) return DEFAULT_YOUTUBE_VIDEOS;

    return parsed
      .filter(
        (item): item is YouTubeVideoItem =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.url === "string" &&
          extractYouTubeVideoId(item.url) !== null
      )
      .map((item) => ({
        id: item.id,
        title: item.title,
        url: item.url,
        description: typeof item.description === "string" ? item.description : "",
        isShort:
          typeof item.isShort === "boolean"
            ? item.isShort
            : isYouTubeShortUrl(item.url),
        visible: item.visible !== false,
      }));
  } catch {
    return DEFAULT_YOUTUBE_VIDEOS;
  }
}
