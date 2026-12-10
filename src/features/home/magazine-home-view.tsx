"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type {
  AlbumSummary,
  DisciplineItem,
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

interface MagazineHomeViewProps {
  ownerDisplayName: string;
  eyebrow: string;
  headline: string;
  intro: string;
  heroSlot: MediaSlotItem;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  featuredProjects: ProjectSummary[];
  disciplines: DisciplineItem[];
  technologies: TechnologyItem[];
  previewAlbums: AlbumSummary[];
}

/**
 * Editorial Magazine Cutout Hero GUI Template:
 * Giant "PORTFOLIO" backdrop lettering with the owner's background-removed
 * portrait cutout standing cleanly in front, "Hello, I'm {Name}" on the left,
 * and specialty highlights on the right.
 */
export function MagazineHomeView({
  ownerDisplayName,
  eyebrow,
  headline,
  intro,
  heroSlot,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  featuredProjects,
  disciplines,
  technologies,
  previewAlbums,
}: MagazineHomeViewProps) {
  const portraitUrl = heroSlot.url;
  const specialtyList = disciplines.slice(0, 4).map((d) => d.name);

  return (
    <div className="overflow-x-clip">
      {/* Magazine Cutout Hero */}
      <section className="relative border-b border-line bg-gradient-to-b from-canvas via-surface/70 to-accent-soft/60 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <Container>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-canvas via-canvas/95 to-accent-soft/80 px-5 pt-8 pb-8 shadow-[var(--shadow-card)] sm:px-10 sm:pt-12 sm:pb-10">
            {/* Giant PORTFOLIO Backdrop Typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none text-center"
            >
              <span className="block font-display text-[clamp(3.6rem,15.5vw,11.5rem)] font-black leading-[0.86] tracking-[-0.04em] text-accent/90 drop-shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
                PORTFOLIO
              </span>
            </div>

            {/* 3-Column Cutout Stage: Left Intro | Center Cutout Standing Over Text | Right Specialties */}
            <div className="relative z-10 -mt-6 grid items-end gap-8 sm:-mt-14 lg:-mt-24 lg:grid-cols-12">
              {/* Bottom-Left: Hello, I'm {NAME} */}
              <div className="order-2 space-y-2 text-center lg:order-1 lg:col-span-4 lg:pb-6 lg:text-left">
                <p className="font-display text-lg font-medium text-muted sm:text-xl">
                  Hello, I&apos;m
                </p>
                <h1 className="font-display text-4xl font-black uppercase tracking-tight text-accent sm:text-5xl lg:text-6xl">
                  {ownerDisplayName}
                </h1>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {eyebrow}
                </p>
              </div>

              {/* Center: Background-Removed Portrait Cutout standing IN FRONT of PORTFOLIO */}
              <div className="order-1 flex justify-center lg:order-2 lg:col-span-4">
                {portraitUrl ? (
                  <div
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                    className="relative flex max-h-[380px] w-full max-w-[300px] items-end justify-center select-none sm:max-h-[440px] sm:max-w-[340px]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={portraitUrl}
                      alt={heroSlot.altText || ownerDisplayName}
                      draggable={false}
                      className="pointer-events-none max-h-[380px] w-auto object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.28)] sm:max-h-[440px]"
                    />
                  </div>
                ) : (
                  <div className="w-full max-w-[280px]">
                    <MediaSlot item={heroSlot} />
                  </div>
                )}
              </div>

              {/* Bottom-Right: Role & Sparkle Specialties */}
              <div className="order-3 space-y-3 text-center lg:col-span-4 lg:pb-6 lg:text-left">
                <h2 className="font-display text-xl font-extrabold text-ink sm:text-2xl">
                  {headline.length <= 42 ? headline : "Software Engineer"}
                </h2>
                <ul className="inline-flex flex-col items-start space-y-1.5 text-sm font-medium text-muted">
                  {specialtyList.map((item) => (
                    <li key={item} className="inline-flex items-center gap-2">
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Clean Intro & CTAs below the magazine cover stage */}
            <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-center sm:flex-row sm:text-left">
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                {intro}
              </p>
              <div className="flex shrink-0 flex-wrap justify-center gap-3">
                <ButtonLink href={primaryCtaHref}>{primaryCtaLabel}</ButtonLink>
                <ButtonLink href={secondaryCtaHref} variant="secondary">
                  {secondaryCtaLabel}
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Projects */}
      <section className="py-16 sm:py-20">
        <Container className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge variant="accent">Selected Work</Badge>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Featured Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              View all projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <Card key={project.slug} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">{project.category}</Badge>
                    <span className="text-xs text-muted">{project.projectType}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-ink">
                    {project.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {project.summary}
                  </p>
                </div>
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  Open case study
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Tech Stack Strip */}
      <section className="border-y border-line bg-surface/60 py-10">
        <Container className="space-y-4">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted">
            Core Technologies &amp; Creative Tools
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {technologies.slice(0, 14).map((tech) => (
              <span
                key={tech.name}
                className="rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink"
              >
                {tech.name}
              </span>
            ))}
          </div>
        </Container>
      </section>

      {/* Watch from YouTube */}
      <section className="py-12">
        <Container>
          <YouTubeWatchSection />
        </Container>
      </section>

      {/* Gallery Preview */}
      {previewAlbums.length > 0 ? (
        <section className="border-t border-line py-16">
          <Container className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <Badge variant="accent">Photography &amp; Media</Badge>
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Visual Highlights
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                Explore full gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {previewAlbums.map((album) => (
                <Card key={album.slug} className="space-y-3 p-4">
                  {album.items[0] ? <MediaSlot item={album.items[0]} /> : null}
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {album.title}
                  </h3>
                  <p className="text-xs text-muted">{album.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </div>
  );
}
