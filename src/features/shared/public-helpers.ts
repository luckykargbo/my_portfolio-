import type { MediaSlotItem } from "@/types/portfolio";

export interface PublicSocialLinks {
  github?: string;
  linkedin?: string;
  x?: string;
  instagram?: string;
  youtube?: string;
}

export interface PublicContactChannels {
  publicEmail?: string;
  whatsapp?: string;
  socials: PublicSocialLinks;
}

export function extractSocialLinks(
  settings:
    | Array<{
        key: string;
        valueType: string;
        stringValue?: string;
        booleanValue?: boolean;
      }>
    | undefined
): { socials: PublicSocialLinks; learningEnabled: boolean } {
  const socials: PublicSocialLinks = {};
  let learningEnabled = true;

  for (const row of settings ?? []) {
    if (row.key === "social_github" && row.stringValue) {
      socials.github = row.stringValue;
    } else if (row.key === "social_linkedin" && row.stringValue) {
      socials.linkedin = row.stringValue;
    } else if (row.key === "social_x" && row.stringValue) {
      socials.x = row.stringValue;
    } else if (row.key === "social_instagram" && row.stringValue) {
      socials.instagram = row.stringValue;
    } else if (row.key === "social_youtube" && row.stringValue) {
      socials.youtube = row.stringValue;
    } else if (row.key === "feature_learning_hub" && row.booleanValue !== undefined) {
      learningEnabled = row.booleanValue;
    }
  }

  return { socials, learningEnabled };
}

export function formatWhatsappHref(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  const digits = trimmed.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}`;
}

export function buildMediaSlot(
  id: string,
  title: string,
  altText: string | null | undefined,
  caption: string | null | undefined,
  slotLabel: string,
  aspectRatio: MediaSlotItem["aspectRatio"] = "4/3"
): MediaSlotItem {
  return {
    id,
    title,
    mediaType: "image",
    altText: altText ?? title,
    caption: caption ?? "",
    slotLabel,
    aspectRatio,
  };
}
