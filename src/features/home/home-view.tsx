"use client";

import Link from "next/link";
import { usePaginatedQuery, useQuery } from "convex/react";
import { ArrowRight, Code2, Cpu, Database, Layers, Palette, Shield, Smartphone } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { INITIAL_DISCIPLINES, INITIAL_TECHNOLOGIES, SITE_CONFIG } from "@/config/site";
import {
  SEED_ALBUMS,
  SEED_LEARNING_RESOURCES,
  SEED_PROJECTS,
  SUPPLIED_PHOTO_SLOTS,
} from "@/data/portfolio-seed";
import type {
  AlbumSummary,
  DisciplineItem,
  DisciplineSlug,
  LearningResource,
  MediaSlotItem,
  ProjectSummary,
  TechnologyItem,
} from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { useThemeConfig } from "@/components/providers/theme-provider";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { YouTubeWatchSection } from "@/components/shared/youtube-watch-section";
import { AgenticHomeView } from "@/features/home/agentic-home-view";
import { MagazineHomeView } from "@/features/home/magazine-home-view";
import { buildMediaSlot } from "@/features/shared/public-helpers";
import { DigitalStudioSection } from "@/three/scenes/digital-studio-section";

const DISCIPLINE_ICONS: Record<DisciplineSlug, typeof Code2> = {
  "software-engineering": Code2,
  "mobile-development": Smartphone,
  cybersecurity: Shield,
  "data-analytics": Database,
  "ui-ux-design": Palette,
  "media-management": Layers,
};

export interface HomeViewData {
  ownerDisplayName?: string;
  eyebrow?: string;
  headline?: string;
  intro?: string;
  heroSlot?: MediaSlotItem;
  aboutSlot?: MediaSlotItem;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  sectionVisibility?: {
    showFeaturedProjects: boolean;
    showDisciplines: boolean;
    showTechnologies: boolean;
    showGalleryPreview: boolean;
    showAboutPreview: boolean;
    showLearningPreview?: boolean;
  };
  featuredProjects?: ProjectSummary[];
  disciplines?: DisciplineItem[];
  technologies?: TechnologyItem[];
  previewAlbums?: AlbumSummary[];
  previewResources?: LearningResource[];
}

/**
 * Full public Homepage view aligned with the editorial light-mode specification.
 */
export function HomeView({ data }: { data?: HomeViewData }) {
  const theme = useThemeConfig();
  const ownerDisplayName = data?.ownerDisplayName ?? SITE_CONFIG.ownerDisplayName;
  const eyebrow = data?.eyebrow ?? "Software Engineering · Personal Portfolio";
  const headline =
    data?.headline ??
    "Engineering reliable web, mobile, and human-centered digital systems.";
  const intro =
    data?.intro ??
    `Full-stack web developer, mobile developer, software engineer, cybersecurity enthusiast, data analyst, UI/UX designer, and media manager. ${SITE_CONFIG.universitySummary}, and ${SITE_CONFIG.flagshipProjectSummary.toLowerCase()}.`;

  const heroSlot = data?.heroSlot ?? SUPPLIED_PHOTO_SLOTS.heroPortrait;
  const aboutSlot = data?.aboutSlot ?? SUPPLIED_PHOTO_SLOTS.universityWorking;
  const primaryCtaLabel = data?.primaryCtaLabel ?? "Explore My Work";
  const primaryCtaHref = data?.primaryCtaHref ?? "/projects";
  const secondaryCtaLabel = data?.secondaryCtaLabel ?? "Contact Me";
  const secondaryCtaHref = data?.secondaryCtaHref ?? "/contact";

  const visibility = data?.sectionVisibility ?? {
    showFeaturedProjects: true,
    showDisciplines: true,
    showTechnologies: true,
    showGalleryPreview: true,
    showAboutPreview: true,
    showLearningPreview: false,
  };

  const featuredProjects =
    data?.featuredProjects ?? SEED_PROJECTS.filter((p) => p.featured).slice(0, 3);
  const disciplines = data?.disciplines ?? INITIAL_DISCIPLINES;
  const technologies =
    data?.technologies ?? INITIAL_TECHNOLOGIES.filter((t) => t.visible);
  const previewAlbums = data?.previewAlbums ?? SEED_ALBUMS.slice(0, 3);
  const previewResources =
    data?.previewResources ?? SEED_LEARNING_RESOURCES.slice(0, 2);

  if (theme.layoutMode === "magazine-cutout") {
    return (
      <MagazineHomeView
        ownerDisplayName={ownerDisplayName}
        eyebrow={eyebrow}
        headline={headline}
        intro={intro}
        heroSlot={heroSlot}
        primaryCtaLabel={primaryCtaLabel}
        primaryCtaHref={primaryCtaHref}
        secondaryCtaLabel={secondaryCtaLabel}
        secondaryCtaHref={secondaryCtaHref}
        featuredProjects={featuredProjects}
        disciplines={disciplines}
        technologies={technologies}
        previewAlbums={previewAlbums}
      />
    );
  }

  if (theme.layoutMode === "agentic-dark") {
    return (
      <AgenticHomeView
        ownerDisplayName={ownerDisplayName}
        eyebrow={eyebrow}
        headline={headline}
        intro={intro}
        heroSlot={heroSlot}
        aboutSlot={aboutSlot}
        primaryCtaLabel={primaryCtaLabel}
        primaryCtaHref={primaryCtaHref}
        secondaryCtaLabel={secondaryCtaLabel}
        secondaryCtaHref={secondaryCtaHref}
        visibility={visibility}
        featuredProjects={featuredProjects}
        disciplines={disciplines}
        technologies={technologies}
        previewAlbums={previewAlbums}
        previewResources={previewResources}
      />
    );
  }

  return (
    <div className="relative overflow-hidden">
      {/* Subtle low-opacity blue atmospheric glow on clean white canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(circle_at_78%_18%,rgba(52,120,246,0.08),transparent_58%)]"
      />

      {/* 1. Hero Section */}
      <section className="relative py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">{eyebrow}</Badge>
                <Badge variant="neutral">{ownerDisplayName}</Badge>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                {headline}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                {intro}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <ButtonLink href={primaryCtaHref} size="lg">
                  {primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href={secondaryCtaHref} variant="secondary" size="lg">
                  {secondaryCtaLabel}
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <MediaSlot item={heroSlot} />
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Short Professional Introduction / Identity Strip */}
      <section className="border-y border-line bg-surface/70 py-10">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Academic Foundation
              </p>
              <p className="font-display text-base font-semibold text-ink">
                Limkokwing University
              </p>
              <p className="text-sm text-muted">
                Third-year Software Engineering student building practical systems
                and team collaborations.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Flagship Endeavor
              </p>
              <p className="font-display text-base font-semibold text-ink">
                Vektolux
              </p>
              <p className="text-sm text-muted">
                Founder and sole developer of Vektolux, showcased as a flagship
                portfolio case study.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Multidisciplinary Craft
              </p>
              <p className="font-display text-base font-semibold text-ink">
                Six Core Disciplines
              </p>
              <p className="text-sm text-muted">
                Spanning full-stack engineering, mobile apps, security, data
                analytics, UI/UX, and digital media.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Featured Projects */}
      {visibility.showFeaturedProjects ? (
        <section className="py-16 sm:py-20">
          <Container>
            <MotionReveal>
              <SectionHeading
                eyebrow="Selected Work"
                title="Featured Projects & Case Studies"
                description="Vektolux leads as my flagship build alongside independent software engineering and university collaboration work."
                action={
                  <ButtonLink href="/projects" variant="secondary" size="sm">
                    View all projects
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                }
              />
            </MotionReveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {featuredProjects.map((project, idx) => (
                <MotionReveal key={project.slug} delay={idx * 0.05}>
                  <Card className="flex h-full flex-col justify-between gap-5 transition-shadow hover:shadow-[var(--shadow-card)]">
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
                              : "Independent Build"}
                        </Badge>
                        {project.isPlaceholder ? (
                          <Badge variant="outline">CMS Slot</Badge>
                        ) : null}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted">
                        {project.summary}
                      </p>
                      <p className="text-xs text-muted">
                        <span className="font-medium text-ink">Contribution:</span>{" "}
                        {project.ownerContribution}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                      >
                        Read case study
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                </MotionReveal>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 4. Professional Disciplines */}
      {visibility.showDisciplines ? (
        <section className="border-t border-line bg-surface/60 py-16 sm:py-20">
          <Container>
            <MotionReveal>
              <SectionHeading
                eyebrow="Expertise"
                title="Six Professional Disciplines"
                description="Explore the interactive 3D Digital Studio below or browse each discipline card — mouse, keyboard, touch, and non-WebGL browsers all supported."
                action={
                  <ButtonLink href="/expertise" variant="secondary" size="sm">
                    Open full expertise page
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                }
              />
            </MotionReveal>

            <div className="mt-10">
              <DigitalStudioSection
                disciplines={disciplines}
                projects={featuredProjects}
              />
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {disciplines.map((discipline, idx) => {
                const Icon = DISCIPLINE_ICONS[discipline.slug] ?? Cpu;
                return (
                  <MotionReveal key={discipline.slug} delay={idx * 0.04}>
                    <Card className="h-full space-y-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-lg font-semibold text-ink">
                        {discipline.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted">
                        {discipline.summary}
                      </p>
                    </Card>
                  </MotionReveal>
                );
              })}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 5. Technology Stack */}
      {visibility.showTechnologies ? (
        <section className="border-t border-line py-14 sm:py-16">
          <Container>
            <SectionHeading
              eyebrow="Toolkit"
              title="Technologies & Frameworks"
              description="Owner-curated languages, frameworks, and tools managed from the dashboard without artificial skill ratings."
            />

            <div className="mt-8 flex flex-wrap gap-2.5">
              {technologies.map((tech) => (
                <span
                  key={tech.name}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-ink"
                >
                  <span>{tech.name}</span>
                  <span className="text-xs text-muted">{tech.category}</span>
                </span>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 6. Selected Photography Preview */}
      {visibility.showGalleryPreview ? (
        <section className="border-t border-line bg-surface/50 py-16 sm:py-20">
          <Container>
            <MotionReveal>
              <SectionHeading
                eyebrow="Photography & Media"
                title="Selected Albums & Moments"
                description="Flexible photo and video albums capturing portraits, university working moments, and public presentations."
                action={
                  <ButtonLink href="/gallery" variant="secondary" size="sm">
                    Open full gallery
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                }
              />
            </MotionReveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {previewAlbums.map((album) => {
                const coverItem = album.items[0];
                return (
                  <Card
                    key={album.slug}
                    className="flex flex-col justify-between gap-4 p-4"
                  >
                    <div className="space-y-4">
                      {coverItem ? <MediaSlot item={coverItem} /> : null}
                      <div className="space-y-1.5 px-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {album.categoryLabel}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {album.title}
                        </h3>
                        <p className="text-sm text-muted">{album.description}</p>
                      </div>
                    </div>
                    <div className="px-1 pb-1">
                      <Link
                        href={`/gallery/${album.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                      >
                        View album
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 6.5 Watch from YouTube */}
      <YouTubeWatchSection />

      {/* 7. About Preview */}
      {visibility.showAboutPreview ? (
        <section className="border-t border-line py-16 sm:py-20">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <MediaSlot item={aboutSlot} />
              </div>
              <div className="space-y-5 lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  About &amp; Journey
                </p>
                <h2 className="font-display text-3xl font-bold text-ink">
                  Building practical software while studying at Limkokwing University.
                </h2>
                <p className="text-base leading-relaxed text-muted">
                  As a third-year Software Engineering student and the founder and
                  sole developer of Vektolux, I work across the stack — from backend
                  architecture and cross-platform mobile apps to UI/UX design,
                  cybersecurity fundamentals, data analytics, and digital media.
                </p>
                <ButtonLink href="/about" variant="secondary">
                  Read full biography &amp; timeline
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      {/* 7.5 Optional Learning Preview */}
      {visibility.showLearningPreview && previewResources.length > 0 ? (
        <section className="border-t border-line bg-surface/40 py-14 sm:py-16">
          <Container>
            <SectionHeading
              eyebrow="Learning Hub"
              title="Latest Notes & Walkthroughs"
              description="Optional tutorials and engineering notes published from the CMS."
              action={
                <ButtonLink href="/learning" variant="secondary" size="sm">
                  View all resources
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {previewResources.map((resource) => (
                <Card key={resource.slug} className="space-y-3">
                  <Badge variant="neutral">{resource.category}</Badge>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-muted">{resource.summary}</p>
                  <Link
                    href={`/learning/${resource.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  >
                    Read note
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 8. Contact CTA */}
      <section className="border-t border-line bg-surface py-16">
        <Container>
          <Card className="flex flex-col items-start justify-between gap-6 bg-canvas p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Get in Touch
              </p>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Open to software engineering roles, collaborations, and select projects.
              </h2>
              <p className="text-sm text-muted sm:text-base">
                Reach out via the contact form, email, or WhatsApp once confirmed
                contact channels are published.
              </p>
            </div>
            <ButtonLink href="/contact" size="lg" className="shrink-0">
              Start a conversation
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </Card>
        </Container>
      </section>
    </div>
  );
}

function ConnectedHomeView() {
  const homePage = useQuery(api.homePage.getPublicHomePage);
  const profile = useQuery(api.profile.getPublicProfile);
  const projects = useQuery(api.projects.listPublishedProjects, {
    featuredOnly: true,
  });
  const disciplines = useQuery(api.disciplines.listVisibleDisciplines);
  const technologies = useQuery(api.technologies.listVisibleTechnologies);
  const albums = useQuery(api.albums.listPublishedAlbums);
  const resourcesPage = usePaginatedQuery(
    api.resources.listPublishedResources,
    {},
    { initialNumItems: 2 }
  );

  const heroSlot: MediaSlotItem | undefined = homePage?.heroImageUrl
    ? {
        ...buildMediaSlot(
          "live-hero-portrait",
          profile?.name ?? "Homepage Portrait",
          homePage.heroImageAlt,
          homePage.heroImageCaption,
          "Published Portrait",
          "4/5"
        ),
        url: homePage.heroImageUrl,
      }
    : undefined;

  const mappedProjects: ProjectSummary[] | undefined =
    projects && projects.length > 0
      ? projects.slice(0, 3).map((p) => ({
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

  const mappedDisciplines: DisciplineItem[] | undefined =
    disciplines && disciplines.length > 0
      ? disciplines.map((d) => ({
          slug: d.slug as DisciplineSlug,
          name: d.name,
          summary: d.summary,
          description: d.description,
          focusAreas: d.focusAreas,
          technologies: [],
        }))
      : undefined;

  const mappedTechnologies: TechnologyItem[] | undefined =
    technologies && technologies.length > 0
      ? technologies.map((t) => ({
          name: t.name,
          category: t.category,
          visible: t.visible,
          sortOrder: t.sortOrder,
        }))
      : undefined;

  const mappedAlbums: AlbumSummary[] | undefined =
    albums && albums.length > 0
      ? albums.slice(0, 3).map((a) => ({
          slug: a.slug,
          title: a.title,
          description: a.description,
          categoryLabel: a.categoryLabel,
          status: "published",
          sortOrder: a.sortOrder,
          items: a.coverUrl
            ? [
                {
                  ...buildMediaSlot(
                    `album-cover-${a.slug}`,
                    a.title,
                    a.coverAlt,
                    a.description,
                    a.categoryLabel,
                    "4/3"
                  ),
                  url: a.coverUrl,
                },
              ]
            : [],
        }))
      : undefined;

  return (
    <HomeView
      data={{
        ownerDisplayName: profile?.name,
        eyebrow: homePage?.eyebrow,
        headline: homePage?.headline,
        intro: homePage?.intro,
        heroSlot,
        primaryCtaLabel: homePage?.primaryCtaLabel,
        primaryCtaHref: homePage?.primaryCtaHref,
        secondaryCtaLabel: homePage?.secondaryCtaLabel,
        secondaryCtaHref: homePage?.secondaryCtaHref,
        sectionVisibility: homePage?.sectionVisibility,
        featuredProjects: mappedProjects,
        disciplines: mappedDisciplines,
        technologies: mappedTechnologies,
        previewAlbums: mappedAlbums,
        previewResources:
          resourcesPage.results.length > 0
            ? resourcesPage.results.map((r) => ({
                slug: r.slug,
                title: r.title,
                summary: r.summary,
                category: r.category,
                tags: r.tags,
                content: [r.content],
                status: r.status,
              }))
            : undefined,
      }}
    />
  );
}

/**
 * Renders live published Convex data when configured, falling back gracefully
 * to baseline seed data while backend environment variables are unset.
 */
export function DynamicHomeView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedHomeView />;
  }
  return <HomeView />;
}
