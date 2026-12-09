"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import type {
  AlbumSummary,
  DisciplineItem,
  LearningResource,
  MediaSlotItem,
  ProjectSummary,
  TechnologyItem,
} from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { YouTubeWatchSection } from "@/components/shared/youtube-watch-section";
import {
  AgentCursorPointer,
  AgenticIntroOverlay,
  AgenticWireframeBox,
} from "@/components/effects/agentic-cursors";
import { DigitalStudioSection } from "@/three/scenes/digital-studio-section";

interface AgenticHomeViewProps {
  ownerDisplayName: string;
  eyebrow: string;
  headline: string;
  intro: string;
  heroSlot: MediaSlotItem;
  aboutSlot: MediaSlotItem;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  visibility: {
    showFeaturedProjects: boolean;
    showDisciplines: boolean;
    showTechnologies: boolean;
    showGalleryPreview: boolean;
    showAboutPreview: boolean;
    showLearningPreview?: boolean;
  };
  featuredProjects: ProjectSummary[];
  disciplines: DisciplineItem[];
  technologies: TechnologyItem[];
  previewAlbums: AlbumSummary[];
  previewResources: LearningResource[];
}

function getInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0]?.slice(0, 2) || "PF").toUpperCase();
}

/**
 * Viral "Agentic Build · Dark Studio" homepage layout:
 * giant crimson PORTFOLIO backdrop behind portrait, orbiting multiplayer cursors,
 * 3D perspective wireframe grid floor, infinite tech marquee, and bold
 * "THINGS I'VE SHIPPED." showcase — 100% powered by live Convex data.
 */
export function AgenticHomeView({
  ownerDisplayName,
  eyebrow,
  headline,
  intro,
  heroSlot,
  aboutSlot,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  visibility,
  featuredProjects,
  disciplines,
  technologies,
  previewAlbums,
  previewResources,
}: AgenticHomeViewProps) {
  const [showIntro, setShowIntro] = useState(true);
  const initials = getInitials(ownerDisplayName);
  const marqueeTechs = [...technologies, ...technologies];

  return (
    <div className="relative overflow-x-clip bg-canvas text-ink">
      <AgenticIntroOverlay
        initials={initials}
        open={showIntro}
        onDone={() => setShowIntro(false)}
      />

      {/* 1. Giant Crimson PORTFOLIO Hero + Portrait + 3D Perspective Floor */}
      <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-14">
        {/* Ambient crimson spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-6 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[#FF2D2D]/18 blur-[120px]"
        />

        <Container className="relative z-10">
          {/* Giant PORTFOLIO Typography Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none text-center"
          >
            <p className="font-display text-[17vw] font-black leading-[0.82] tracking-[-0.06em] text-transparent bg-gradient-to-b from-[#FF3B3B] via-[#E11D48] to-[#5B0B14] bg-clip-text sm:text-[138px] lg:text-[184px]">
              PORTFOLIO
            </p>
          </div>

          <div className="relative -mt-6 grid items-center gap-8 lg:-mt-16 lg:grid-cols-12">
            {/* Left Intro & Name */}
            <div className="relative space-y-5 lg:col-span-4">
              <div className="agentic-cursor-float inline-block">
                <AgentCursorPointer label="Hero · Copy" color="#38BDF8" />
              </div>

              <div className="inline-flex flex-wrap items-center gap-2">
                <Badge variant="accent">{eyebrow}</Badge>
                <button
                  type="button"
                  onClick={() => setShowIntro(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300 transition-colors hover:border-[#FF2D2D] hover:text-white"
                >
                  <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  Replay Agentic Intro
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                  Hello, I&apos;m
                </p>
                <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
                  {ownerDisplayName}
                </h1>
                <p className="font-display text-base font-semibold text-[#FF4D4D]">
                  {headline}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-muted">{intro}</p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ButtonLink href={primaryCtaHref} size="md">
                  {primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href={secondaryCtaHref} variant="secondary" size="md">
                  {secondaryCtaLabel}
                </ButtonLink>
              </div>
            </div>

            {/* Center Portrait */}
            <div className="relative mx-auto w-full max-w-sm lg:col-span-4">
              <div className="agentic-cursor-float absolute -left-3 top-6 z-20 hidden sm:block">
                <AgentCursorPointer label="Portrait" color="#F59E0B" />
              </div>
              <MediaSlot
                item={heroSlot}
                className="border-white/15 bg-surface shadow-[0_20px_70px_rgba(255,45,45,0.18)]"
              />
            </div>

            {/* Right Status & Authentic Milestones */}
            <div className="space-y-4 lg:col-span-4">
              <AgenticWireframeBox
                agentLabel="Layout"
                agentColor="#22C55E"
                dimensionLabel="status · live"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF4D4D]">
                  Currently Building
                </p>
                <p className="mt-2 font-display text-lg font-bold text-white">
                  Vektolux &amp; Multidisciplinary Systems
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Third-year Software Engineering student at Limkokwing University
                  and founder &amp; sole developer of Vektolux.
                </p>
              </AgenticWireframeBox>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-line bg-surface/90 p-3.5">
                  <p className="font-display text-xl font-black text-white">3rd</p>
                  <p className="mt-0.5 text-[11px] text-muted">Year SE Student</p>
                </div>
                <div className="rounded-xl border border-line bg-surface/90 p-3.5">
                  <p className="font-display text-xl font-black text-[#FF4D4D]">6</p>
                  <p className="mt-0.5 text-[11px] text-muted">Core Disciplines</p>
                </div>
                <div className="rounded-xl border border-line bg-surface/90 p-3.5">
                  <p className="font-display text-xl font-black text-white">
                    {featuredProjects.length}+
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">Showcase Slots</p>
                </div>
              </div>
            </div>
          </div>
        </Container>

        {/* 3D Perspective Grid Floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto mt-10 h-28 w-full max-w-6xl overflow-hidden"
        >
          <div className="agentic-perspective-grid h-56 w-full" />
        </div>
      </section>

      {/* 2. Infinite Tech Stack Marquee */}
      {visibility.showTechnologies ? (
        <section
          aria-label="Technologies marquee"
          className="overflow-hidden border-y border-line bg-surface/80 py-5"
        >
          <div className="agentic-marquee-track items-center gap-8">
            {marqueeTechs.map((tech, index) => (
              <div
                key={`${tech.name}-${index}`}
                className="flex items-center gap-8 whitespace-nowrap"
              >
                <span className="font-display text-lg font-black uppercase tracking-wider text-white sm:text-xl">
                  {tech.name}
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rotate-45 bg-[#FF2D2D]"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 3. Bold "THINGS I'VE SHIPPED." Project Showcase */}
      {visibility.showFeaturedProjects ? (
        <section className="py-16 sm:py-24">
          <Container className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D]">
                  01 · Selected Work
                </p>
                <h2 className="mt-2 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">
                  THINGS I&apos;VE{" "}
                  <span className="text-[#FF2D2D]">SHIPPED.</span>
                </h2>
              </div>
              <div className="max-w-sm space-y-3">
                <p className="text-sm text-muted">
                  Vektolux leads as my flagship software build alongside
                  independent engineering builds and university collaborations.
                </p>
                <ButtonLink href="/projects" variant="secondary" size="sm">
                  View all projects
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>

            <div className="space-y-4">
              {featuredProjects.map((project, idx) => (
                <AgenticWireframeBox
                  key={project.slug}
                  agentLabel={idx === 0 ? "Flagship" : "Ship"}
                  agentColor={idx === 0 ? "#FF2D2D" : idx === 1 ? "#A855F7" : "#F59E0B"}
                  dimensionLabel={`0${idx + 1} · ${project.projectType}`}
                >
                  <div className="grid items-center gap-6 lg:grid-cols-12">
                    <div className="space-y-2 lg:col-span-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            project.projectType === "flagship"
                              ? "accent"
                              : "neutral"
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
                      <h3 className="font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                        {project.title}
                      </h3>
                    </div>

                    <div className="space-y-3 lg:col-span-5">
                      <p className="text-sm leading-relaxed text-muted">
                        {project.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] font-medium text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex lg:col-span-3 lg:justify-end">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#FF2D2D] hover:bg-[#FF2D2D]"
                      >
                        View Case Study
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </AgenticWireframeBox>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 4. Interactive 3D Digital Studio */}
      {visibility.showDisciplines ? (
        <section className="border-t border-line bg-surface/40 py-16 sm:py-20">
          <Container className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D]">
                  02 · Interactive 3D Studio
                </p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
                  Six Core Disciplines
                </h2>
              </div>
              <ButtonLink href="/expertise" variant="secondary" size="sm">
                Full expertise matrix
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            <DigitalStudioSection
              disciplines={disciplines}
              projects={featuredProjects}
            />
          </Container>
        </section>
      ) : null}

      {/* 5. Background & Philosophy (About Preview) */}
      {visibility.showAboutPreview ? (
        <section className="border-t border-line py-16 sm:py-20">
          <Container>
            <AgenticWireframeBox
              agentLabel="Wireframing"
              agentColor="#EC4899"
              dimensionLabel="about · philosophy"
            >
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-4">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D]">
                    03 · About
                  </p>
                  <h2 className="font-display text-3xl font-black tracking-tight text-white">
                    Background &amp; Philosophy
                  </h2>
                  <MediaSlot item={aboutSlot} />
                </div>

                <div className="space-y-5 lg:col-span-8">
                  <p className="font-display text-xl font-medium leading-relaxed text-slate-200 sm:text-2xl">
                    Building practical software while studying Software
                    Engineering at{" "}
                    <span className="font-bold text-[#FF4D4D]">
                      Limkokwing University
                    </span>
                    . As founder and sole developer of{" "}
                    <span className="font-bold text-[#FF4D4D]">Vektolux</span>,
                    I work across full-stack web, mobile apps, cybersecurity,
                    data analytics, UI/UX design, and digital media.
                  </p>
                  <ButtonLink href="/about" variant="secondary">
                    Read full biography &amp; timeline
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </div>
            </AgenticWireframeBox>
          </Container>
        </section>
      ) : null}

      {/* 6. Selected Photography Preview */}
      {visibility.showGalleryPreview ? (
        <section className="border-t border-line bg-surface/40 py-16 sm:py-20">
          <Container className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D]">
                  04 · Photography &amp; Media
                </p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
                  Selected Albums &amp; Moments
                </h2>
              </div>
              <ButtonLink href="/gallery" variant="secondary" size="sm">
                Open full gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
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
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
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

      {/* 6.5 Watch from YouTube (only renders when owner adds YouTube videos) */}
      <YouTubeWatchSection />

      {/* 7. Optional Learning Preview */}
      {visibility.showLearningPreview && previewResources.length > 0 ? (
        <section className="border-t border-line py-14 sm:py-16">
          <Container className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D]">
                  05 · Learning Hub
                </p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-white">
                  Latest Notes &amp; Walkthroughs
                </h2>
              </div>
              <ButtonLink href="/learning" variant="secondary" size="sm">
                View all resources
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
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
      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FF2D2D]/15 blur-3xl"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl space-y-2">
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Get in touch
                </p>
                <h2 className="font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  Open to engineering roles, collaborations &amp; select builds.
                </h2>
                <p className="text-sm text-muted">
                  Send an enquiry through the contact form, reach out by direct
                  email or WhatsApp, or explore my work.
                </p>
              </div>
              <ButtonLink href="/contact" size="lg">
                Start a conversation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
