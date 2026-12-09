"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowRight } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { INITIAL_DISCIPLINES, INITIAL_TECHNOLOGIES } from "@/config/site";
import { SEED_PROJECTS } from "@/data/portfolio-seed";
import type {
  DisciplineItem,
  DisciplineSlug,
  ProjectSummary,
  TechnologyItem,
} from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { DigitalStudioSection } from "@/three/scenes/digital-studio-section";

export interface ExpertiseViewData {
  disciplines?: DisciplineItem[];
  technologies?: TechnologyItem[];
  projects?: ProjectSummary[];
}

/**
 * Expertise page displaying the six professional disciplines, curated technologies,
 * and an accessible foundation for the Phase 6 3D Digital Studio.
 */
export function ExpertiseView({ data }: { data?: ExpertiseViewData }) {
  const disciplines = data?.disciplines ?? INITIAL_DISCIPLINES;
  const visibleTechs = (data?.technologies ?? INITIAL_TECHNOLOGIES).filter(
    (t) => t.visible
  );
  const projects = data?.projects ?? SEED_PROJECTS;

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-16">
        <section className="space-y-4">
          <Badge variant="accent">Capabilities &amp; Stack</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Professional Disciplines &amp; Technologies
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            Six core areas spanning software architecture, cross-platform mobile
            development, security fundamentals, data analytics, UI/UX design, and
            digital media workflows.
          </p>
        </section>

        {/* Interactive 3D Digital Studio with accessible DOM fallback */}
        <DigitalStudioSection disciplines={disciplines} projects={projects} />

        {/* Six Disciplines Grid */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="Disciplines"
            title="Core Practice Areas"
            description="Each discipline connects to owner-curated technologies and relevant portfolio projects."
          />

          <div className="grid gap-6 md:grid-cols-2">
            {disciplines.map((discipline) => {
              const relatedProjects = projects
                .filter((project) =>
                  project.technologies.some((tech) =>
                    discipline.technologies.includes(tech)
                  )
                )
                .slice(0, 2);

              return (
                <Card
                  key={discipline.slug}
                  className="flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {discipline.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {discipline.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {discipline.focusAreas.map((area) => (
                        <Badge key={area} variant="neutral">
                          {area}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-line pt-4">
                    {discipline.technologies.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {discipline.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {relatedProjects.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span className="font-medium text-ink">Related work:</span>
                        {relatedProjects.map((proj) => (
                          <Link
                            key={proj.slug}
                            href={`/projects/${proj.slug}`}
                            className="inline-flex items-center gap-1 text-accent hover:underline"
                          >
                            {proj.title}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Technology Catalog */}
        <section className="space-y-6 border-t border-line pt-12">
          <SectionHeading
            eyebrow="Technology Catalog"
            title="Languages, Frameworks & Tools"
            description="No invented skill percentages — visibility, ordering, and discipline grouping are controlled in the CMS."
          />

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {visibleTechs.map((tech) => (
              <div
                key={tech.name}
                className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"
              >
                <span className="text-sm font-semibold text-ink">
                  {tech.name}
                </span>
                <span className="text-xs text-muted">{tech.category}</span>
              </div>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}

function ConnectedExpertiseView() {
  const disciplines = useQuery(api.disciplines.listVisibleDisciplines);
  const technologies = useQuery(api.technologies.listVisibleTechnologies);
  const projects = useQuery(api.projects.listPublishedProjects, {});

  const mappedDisciplines: DisciplineItem[] | undefined =
    disciplines && disciplines.length > 0
      ? disciplines.map((d) => ({
          slug: d.slug as DisciplineSlug,
          name: d.name,
          summary: d.summary,
          description: d.description,
          focusAreas: d.focusAreas,
          technologies: (technologies ?? [])
            .filter((t) => t.disciplineId === d._id)
            .map((t) => t.name),
        }))
      : undefined;

  const mappedTechs: TechnologyItem[] | undefined =
    technologies && technologies.length > 0
      ? technologies.map((t) => ({
          name: t.name,
          category: t.category,
          visible: t.visible,
          sortOrder: t.sortOrder,
        }))
      : undefined;

  const mappedProjects: ProjectSummary[] | undefined =
    projects && projects.length > 0
      ? projects.map((p) => ({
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
      : undefined;

  return (
    <ExpertiseView
      data={{
        disciplines: mappedDisciplines,
        technologies: mappedTechs,
        projects: mappedProjects,
      }}
    />
  );
}

export function DynamicExpertiseView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedExpertiseView />;
  }
  return <ExpertiseView />;
}
