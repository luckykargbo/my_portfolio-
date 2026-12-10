"use client";

/**
 * Dynamically loads @imgly/background-removal in the browser (0 KB initial bundle)
 * and converts an image File/URL into a transparent PNG File with its background removed.
 */
export async function removeImageBackground(
  source: File | string,
  baseName = "cutout"
): Promise<File> {
  const { removeBackground } = await import("@imgly/background-removal");

  let input: File | Blob = source as File;
  if (typeof source === "string") {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error("Could not load image for background removal.");
    }
    input = await res.blob();
  }

  const resultBlob = await removeBackground(input, {
    output: {
      format: "image/png",
      quality: 0.92,
    },
  });

  const cleanBase = baseName.replace(/\.[^.]+$/, "").trim() || "cutout";
  return new File([resultBlob], `${cleanBase}-nobg.png`, {
    type: "image/png",
  });
}
