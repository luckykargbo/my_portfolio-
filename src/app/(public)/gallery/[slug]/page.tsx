import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_ALBUMS } from "@/data/portfolio-seed";
import { DynamicAlbumDetailView } from "@/features/gallery/album-detail-view";

interface AlbumPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_ALBUMS.map((album) => ({ slug: album.slug }));
}

export async function generateMetadata({
  params,
}: AlbumPageProps): Promise<Metadata> {
  const { slug } = await params;
  const album = SEED_ALBUMS.find((a) => a.slug === slug);
  return {
    title: album ? album.title : slug,
    description:
      album?.description ??
      "Photography and media album retrieved dynamically from Convex.",
  };
}

export default async function AlbumDetailPage({ params }: AlbumPageProps) {
  const { slug } = await params;
  const album = SEED_ALBUMS.find((a) => a.slug === slug);
  const hasConvex = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL?.trim());

  if (!album && !hasConvex) {
    notFound();
  }

  return <DynamicAlbumDetailView slug={slug} fallbackAlbum={album} />;
}
