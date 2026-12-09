import type { Metadata } from "next";
import { DynamicGalleryView } from "@/features/gallery/gallery-view";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photography albums, working moments, campus activities, and presentation highlights.",
};

export default function GalleryPage() {
  return <DynamicGalleryView />;
}
