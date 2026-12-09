import type { MutationCtx } from "../_generated/server";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function assertValidHexColor(value: string, label: string): string {
  const trimmed = value.trim().toUpperCase();
  if (!HEX_COLOR_REGEX.test(trimmed)) {
    throw new Error(`${label} must be a valid 6-digit hex color (e.g. #3478F6).`);
  }
  return trimmed;
}

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
]);

const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
]);

export function assertValidSlug(slug: string): string {
  const normalized = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(normalized) || normalized.length < 2 || normalized.length > 80) {
    throw new Error(
      "Slug must be 2–80 lowercase alphanumeric characters separated by hyphens."
    );
  }
  return normalized;
}

export function assertNonEmptyText(
  value: string,
  fieldLabel: string,
  min = 1,
  max = 5000
): string {
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw new Error(
      `${fieldLabel} must be between ${min} and ${max} characters.`
    );
  }
  return trimmed;
}

export function assertValidEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalized) || normalized.length > 254) {
    throw new Error("Please provide a valid email address.");
  }
  return normalized;
}

export function assertSafeUrl(
  url: string | undefined,
  allowRelative = false
): string | undefined {
  if (url === undefined) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (allowRelative && trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) {
      throw new Error("Protocol-relative URLs are not permitted.");
    }
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Invalid URL format.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http:// and https:// URLs are permitted.");
  }

  return parsed.toString();
}

export function assertValidMediaMetadata(
  type: "image" | "video" | "document",
  mimeType: string,
  sizeBytes: number
) {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    throw new Error("Uploaded file size must be greater than zero.");
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  if (type === "image") {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(normalizedMime)) {
      throw new Error("Unsupported image format. Allowed: JPEG, PNG, WebP, AVIF.");
    }
    if (sizeBytes > MAX_IMAGE_BYTES) {
      throw new Error("Image exceeds the 10 MB upload limit.");
    }
    return;
  }

  if (type === "video") {
    if (!ALLOWED_VIDEO_MIME_TYPES.has(normalizedMime)) {
      throw new Error("Unsupported video format. Allowed: MP4, WebM.");
    }
    if (sizeBytes > MAX_VIDEO_BYTES) {
      throw new Error("Video exceeds the 50 MB upload limit.");
    }
    return;
  }

  if (!ALLOWED_DOCUMENT_MIME_TYPES.has(normalizedMime)) {
    throw new Error("Unsupported document format. Allowed: PDF.");
  }
  if (sizeBytes > MAX_DOCUMENT_BYTES) {
    throw new Error("Document exceeds the 10 MB upload limit.");
  }
}

export async function recordAuditEvent(
  ctx: MutationCtx,
  params: {
    actorId: string;
    actorEmail?: string;
    action: string;
    entityType: string;
    entityId: string;
    summary?: string;
  }
) {
  await ctx.db.insert("auditEvents", {
    actorId: params.actorId,
    actorEmail: params.actorEmail,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    summary: params.summary,
    createdAt: Date.now(),
  });
}
