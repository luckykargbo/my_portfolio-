import type { Id } from "../../../../convex/_generated/dataModel";

export type UploadMediaType = "image" | "video" | "document";

const IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);
const DOC_MIMES = new Set(["application/pdf"]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;

export function detectAndValidateFile(file: File): UploadMediaType {
  const mime = file.type.toLowerCase();

  if (IMAGE_MIMES.has(mime)) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name} exceeds the 10 MB image limit.`);
    }
    return "image";
  }

  if (VIDEO_MIMES.has(mime)) {
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error(`${file.name} exceeds the 50 MB video limit.`);
    }
    return "video";
  }

  if (DOC_MIMES.has(mime)) {
    if (file.size > MAX_DOC_BYTES) {
      throw new Error(`${file.name} exceeds the 10 MB PDF limit.`);
    }
    return "document";
  }

  throw new Error(
    `Unsupported file type "${file.type || "unknown"}" for ${file.name}. Allowed: JPEG, PNG, WebP, AVIF, MP4, WebM, PDF.`
  );
}

export async function uploadFileToConvex(
  file: File,
  generateUploadUrl: () => Promise<string>
): Promise<{
  storageId: Id<"_storage">;
  mediaType: UploadMediaType;
  mimeType: string;
  sizeBytes: number;
}> {
  const mediaType = detectAndValidateFile(file);
  const uploadUrl = await generateUploadUrl();

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!response.ok) {
    throw new Error(`Upload failed for ${file.name} (HTTP ${response.status}).`);
  }

  const json = (await response.json()) as { storageId?: string };
  if (!json.storageId) {
    throw new Error(`Convex Storage did not return a storageId for ${file.name}.`);
  }

  return {
    storageId: json.storageId as Id<"_storage">,
    mediaType,
    mimeType: file.type.toLowerCase(),
    sizeBytes: file.size,
  };
}
