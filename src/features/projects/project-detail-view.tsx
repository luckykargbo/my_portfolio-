"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft, ExternalLink, GitBranch } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { MediaSlotItem, ProjectSummary } from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { buildMediaSlot } from "@/features/shared/public-helpers";

interface ProjectDetailViewProps {
  project: ProjectSummary;
  coverSlot?: MediaSlotItem;
  screenshots?: MediaSlotItem[];
}

/**
 * Case study detail view clearly separating owner contribution from team scope
 * and displaying verified links only when supplied.
 */
export function ProjectDetailView({
  project,
  coverSlot,
  screenshots = [],
}: ProjectDetailViewProps) {
  const resolvedCover = coverSlot ?? {
    id: `project-cover-${project.slug}`,
    title: `${project.title} Cover & Screenshots`,
    mediaType: "image",
    altText: `Visual showcase slot for ${project.title}.`,
    caption:
      "Upload cover imagery, screenshots, and optional promotional video in the Projects module of the owner CMS.",
    slotLabel: "Project Media Slot",
    aspectRatio: "16/10",
  };

  return (
    <div className="py-14 sm:py-20">
      <Container className="max-w-4xl space-y-10">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all projects
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={project.projectType === "flagship" ? "accent" : "neutral"}
            >
              {project.projectType === "flagship"
                ? "Flagship Project"
                : project.projectType}
            </Badge>
            <Badge variant="outline">{project.category}</Badge>
            {project.isPlaceholder ? (
              <Badge variant="outline">CMS Placeholder</Badge>
            ) : null}
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {project.title}
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            {project.summary}
          </p>
        </header>

        <MediaSlot item={resolvedCover} />

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Owner Contribution
            </p>
            <p className="text-sm leading-relaxed text-ink">
              {project.ownerContribution}
            </p>
            {project.collaborationNote ? (
              <p className="pt-1 text-xs leading-relaxed text-muted">
                {project.collaborationNote}
              </p>
            ) : null}
          </Card>

          <Card className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Technologies
            </p>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-surface px-3 py-1 text-xs font-medium text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <Card className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            Case Study Overview
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted sm:text-base">
            {project.description}
          </p>
        </Card>

        {screenshots.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {screenshots.map((shot) => (
              <MediaSlot key={shot.id} item={shot} />
            ))}
          </div>
        ) : null}

        <Card className="flex flex-wrap items-center justify-between gap-4 bg-surface/60">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              Project Links &amp; Repository
            </p>
            <p className="text-xs text-muted">
              Verified live website and GitHub repository links appear here when
              supplied in the CMS.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Live Demo
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Source Code
                <GitBranch className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {!project.liveUrl && !project.repoUrl ? (
              <Badge variant="neutral">Links Pending Owner Input</Badge>
            ) : null}
          </div>
        </Card>
      </Container>
    </div>
  );
}

function ConnectedProjectDetailView({
  slug,
  fallbackProject,
}: {
  slug: string;
  fallbackProject?: ProjectSummary;
}) {
  const live = useQuery(api.projects.getPublishedProjectBySlug, { slug });

  if (live === undefined && !fallbackProject) {
    return (
      <Container className="py-20">
        <p className="text-sm text-muted">Loading case study...</p>
      </Container>
    );
  }

  if (live) {
    const coverSlot: MediaSlotItem | undefined = live.coverUrl
      ? {
          ...buildMediaSlot(
            `cover-${live._id}`,
            live.title,
            live.coverAlt,
            "",
            live.projectType,
            "16/10"
          ),
          url: live.coverUrl,
        }
      : undefined;

    const screenshots: MediaSlotItem[] = live.screenshots.map((s) => ({
      ...buildMediaSlot(s._id, s.title, s.altText, s.caption, "Screenshot", "16/10"),
      url: s.url,
    }));

    return (
      <ProjectDetailView
        project={{
          slug: live.slug,
          title: live.title,
          summary: live.summary,
          description: live.description,
          category: live.category,
          projectType: live.projectType,
          ownerContribution: live.ownerContribution,
          collaborationNote: live.collaborationNote,
          technologies: live.technologies,
          featured: live.featured,
          status: live.status,
          sortOrder: live.sortOrder,
          liveUrl: live.liveUrl,
          repoUrl: live.repoUrl,
        }}
        coverSlot={coverSlot}
        screenshots={screenshots}
      />
    );
  }

  if (fallbackProject) {
    return <ProjectDetailView project={fallbackProject} />;
  }

  return (
    <Container className="py-20 space-y-4">
      <h1 className="font-display text-2xl font-bold text-ink">
        Project Not Found
      </h1>
      <Link href="/projects" className="text-sm font-medium text-accent hover:underline">
        ← Back to all projects
      </Link>
    </Container>
  );
}

export function DynamicProjectDetailView({
  slug,
  fallbackProject,
}: {
  slug: string;
  fallbackProject?: ProjectSummary;
}) {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return (
      <ConnectedProjectDetailView
        slug={slug}
        fallbackProject={fallbackProject}
      />
    );
  }
  return fallbackProject ? <ProjectDetailView project={fallbackProject} /> : null;
}
