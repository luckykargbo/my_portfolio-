import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_PROJECTS } from "@/data/portfolio-seed";
import { DynamicProjectDetailView } from "@/features/projects/project-detail-view";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = SEED_PROJECTS.find((p) => p.slug === slug);
  return {
    title: project ? project.title : slug,
    description:
      project?.summary ??
      "Portfolio case study retrieved dynamically from Convex.",
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = SEED_PROJECTS.find((p) => p.slug === slug);
  const hasConvex = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL?.trim());

  if (!project && !hasConvex) {
    notFound();
  }

  return <DynamicProjectDetailView slug={slug} fallbackProject={project} />;
}
