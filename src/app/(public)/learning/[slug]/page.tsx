import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_LEARNING_RESOURCES } from "@/data/portfolio-seed";
import { DynamicResourceDetailView } from "@/features/learning/resource-detail-view";

interface ResourcePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_LEARNING_RESOURCES.map((resource) => ({ slug: resource.slug }));
}

export async function generateMetadata({
  params,
}: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = SEED_LEARNING_RESOURCES.find((r) => r.slug === slug);
  return {
    title: resource ? resource.title : slug,
    description:
      resource?.summary ??
      "Technical resource retrieved dynamically from Convex.",
  };
}

export default async function ResourceDetailPage({ params }: ResourcePageProps) {
  const { slug } = await params;
  const resource = SEED_LEARNING_RESOURCES.find((r) => r.slug === slug);
  const hasConvex = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL?.trim());

  if (!resource && !hasConvex) {
    notFound();
  }

  return (
    <DynamicResourceDetailView slug={slug} fallbackResource={resource} />
  );
}
