"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowRight } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { SEED_PROJECTS } from "@/data/portfolio-seed";
import type { ProjectSummary, ProjectType } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const TYPE_FILTERS: { label: string; value: "all" | ProjectType }[] = [
  { label: "All Work", value: "all" },
  { label: "Flagship", value: "flagship" },
  { label: "Independent", value: "independent" },
  { label: "Collaborations", value: "collaboration" },
  { label: "Experiments", value: "experiment" },
];

/**
 * Filterable portfolio projects showcase featuring Vektolux first.
 */
export function ProjectsView({
  projects = SEED_PROJECTS,
}: {
  projects?: ProjectSummary[];
}) {
  const [activeType, setActiveType] = useState<"all" | ProjectType>("all");

  const filteredProjects = projects.filter((project) =>
    activeType === "all" ? true : project.projectType === activeType
  );

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-12">
        <header className="space-y-4">
          <Badge variant="accent">Portfolio Showcase</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Projects &amp; Collaborations
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            Vektolux appears here as my flagship software project alongside
            independent builds, Limkokwing University collaborations, and
            technical studies.
          </p>
        </header>

        <div
          role="group"
          aria-label="Filter projects by type"
          className="flex flex-wrap gap-2"
        >
          {TYPE_FILTERS.map((filter) => {
            const selected = activeType === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveType(filter.value)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  selected
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-canvas text-muted hover:bg-surface hover:text-ink"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <Card
              key={project.slug}
              className="flex flex-col justify-between gap-6 transition-shadow hover:shadow-[var(--shadow-card)]"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      project.projectType === "flagship" ? "accent" : "neutral"
                    }
                  >
                    {project.projectType === "flagship"
                      ? "Flagship Project"
                      : project.projectType === "collaboration"
                        ? "University Collaboration"
                        : project.projectType === "experiment"
                          ? "Technical Study"
                          : "Independent Build"}
                  </Badge>
                  <Badge variant="outline">{project.category}</Badge>
                  {project.isPlaceholder ? (
                    <Badge variant="outline">CMS Slot</Badge>
                  ) : null}
                </div>

                <h2 className="font-display text-2xl font-semibold text-ink">
                  {project.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
                <p className="text-xs text-muted">
                  <span className="font-semibold text-ink">
                    Owner contribution:
                  </span>{" "}
                  {project.ownerContribution}
                </p>
                {project.collaborationNote ? (
                  <p className="text-xs text-muted">{project.collaborationNote}</p>
                ) : null}
              </div>

              <div className="space-y-4 border-t border-line pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Open case study
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </div>
  );
}

function ConnectedProjectsView() {
  const rows = useQuery(api.projects.listPublishedProjects, {});

  const projects: ProjectSummary[] =
    rows && rows.length > 0
      ? rows.map((p) => ({
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          description: p.summary,
          category: p.category,
          projectType: p.projectType,
          ownerContribution: p.ownerContribution,
          collaborationNote: p.collaborationNote,
          technologies: p.technologies,
          featured: p.featured,
          status: "published",
          sortOrder: p.sortOrder,
          liveUrl: p.liveUrl,
          repoUrl: p.repoUrl,
        }))
      : SEED_PROJECTS;

  return <ProjectsView projects={projects} />;
}

export function DynamicProjectsView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedProjectsView />;
  }
  return <ProjectsView />;
}
