"use client";

import { useQuery } from "convex/react";
import { Download, GraduationCap, Layers, Sparkles } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { SITE_CONFIG } from "@/config/site";
import { SEED_TIMELINE, SUPPLIED_PHOTO_SLOTS } from "@/data/portfolio-seed";
import type { MediaSlotItem, TimelineEntry } from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import { SectionHeading } from "@/components/shared/section-heading";
import { buildMediaSlot } from "@/features/shared/public-helpers";

export interface AboutViewData {
  name?: string;
  biography?: string;
  portraitSlot?: MediaSlotItem;
  resumeUrl?: string | null;
  timeline?: TimelineEntry[];
}

/**
 * About page view covering biography, Limkokwing University education,
 * journey milestones, and initial Photo 2 & Photo 3 placements.
 */
export function AboutView({ data }: { data?: AboutViewData }) {
  const name = data?.name ?? SITE_CONFIG.ownerDisplayName;
  const biography = data?.biography;
  const portraitSlot =
    data?.portraitSlot ?? SUPPLIED_PHOTO_SLOTS.universityWorking;
  const resumeUrl = data?.resumeUrl;
  const timeline = data?.timeline ?? SEED_TIMELINE;

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-16">
        {/* Biography Intro */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="accent">About Me</Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {name}
            </h1>
            {biography ? (
              <p className="whitespace-pre-wrap text-base leading-relaxed text-muted sm:text-lg">
                {biography}
              </p>
            ) : (
              <>
                <p className="text-base leading-relaxed text-muted sm:text-lg">
                  I am a multidisciplinary software developer and technology
                  enthusiast combining full-stack web engineering, mobile
                  development, cybersecurity interest, data analytics, UI/UX
                  design, and digital media management.
                </p>
                <p className="text-base leading-relaxed text-muted">
                  Currently a {SITE_CONFIG.universitySummary.toLowerCase()}, I
                  am also the{" "}
                  {SITE_CONFIG.flagshipProjectSummary.toLowerCase()}. Extended
                  personal narrative and optional downloadable CV will appear
                  directly from your private CMS once supplied.
                </p>
              </>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/projects">Explore Projects</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Contact Me
              </ButtonLink>
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-canvas px-5 text-sm font-medium text-ink hover:bg-surface"
                >
                  <Download className="h-4 w-4 text-accent" aria-hidden="true" />
                  Download CV
                </a>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-5">
            <MediaSlot item={portraitSlot} />
          </div>
        </section>

        {/* Core Pillars */}
        <section className="grid gap-6 md:grid-cols-3">
          <Card className="space-y-2.5">
            <GraduationCap className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Education
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Third-year Software Engineering student at Limkokwing University,
              focused on software design, algorithms, and collaborative builds.
            </p>
          </Card>

          <Card className="space-y-2.5">
            <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Flagship Initiative
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Founder and sole developer of Vektolux — applying full-stack
              architecture and product design to a complete software build.
            </p>
          </Card>

          <Card className="space-y-2.5">
            <Layers className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-ink">
              CV / Resume
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              {resumeUrl
                ? "Verified PDF resume available above."
                : "A verified PDF resume download button will appear automatically once uploaded and enabled in the owner dashboard."}
            </p>
          </Card>
        </section>

        {/* Journey & Milestones Timeline */}
        <section className="space-y-8 border-t border-line pt-14">
          <SectionHeading
            eyebrow="Journey & Milestones"
            title="Academic & Engineering Path"
            description="Timeline entries and presentation appearances are editable and reorderable from Convex."
          />

          <div className="space-y-6">
            {timeline.map((entry) => (
              <Card
                key={entry.id}
                className="grid items-center gap-6 lg:grid-cols-12"
              >
                <div
                  className={
                    entry.mediaSlot
                      ? "space-y-2 lg:col-span-7"
                      : "space-y-2 lg:col-span-12"
                  }
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {entry.dateLabel}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-ink">
                    {entry.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted sm:text-base">
                    {entry.description}
                  </p>
                </div>
                {entry.mediaSlot ? (
                  <div className="lg:col-span-5">
                    <MediaSlot item={entry.mediaSlot} />
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </section>

        {/* Presentations Highlight */}
        <section className="rounded-2xl border border-line bg-surface/70 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Public Appearances
              </p>
              <h2 className="font-display text-2xl font-bold text-ink">
                University Presentations &amp; Demonstrations
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Photo 3 is initially assigned here to highlight podium
                presentations and university speaking moments. You can swap or
                assign any uploaded photo from your CMS albums at any time.
              </p>
              <ButtonLink
                href="/gallery/presentations-and-speaking"
                variant="secondary"
                size="sm"
              >
                View Presentations Album
              </ButtonLink>
            </div>
            <div className="lg:col-span-6">
              <MediaSlot item={SUPPLIED_PHOTO_SLOTS.podiumPresentation} />
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}

function ConnectedAboutView() {
  const profile = useQuery(api.profile.getPublicProfile);
  const timelineRows = useQuery(api.timelineEntries.listVisibleTimeline);

  const portraitSlot: MediaSlotItem | undefined = profile?.portraitUrl
    ? {
        ...buildMediaSlot(
          "live-about-portrait",
          profile.name,
          profile.portraitAlt,
          "",
          "Profile Portrait",
          "4/3"
        ),
        url: profile.portraitUrl,
      }
    : undefined;

  const timeline: TimelineEntry[] | undefined =
    timelineRows && timelineRows.length > 0
      ? timelineRows.map((entry) => ({
          id: entry._id,
          title: entry.title,
          dateLabel: entry.dateLabel,
          description: entry.description,
          mediaSlot: entry.media[0]
            ? {
                ...buildMediaSlot(
                  entry.media[0]._id,
                  entry.media[0].title,
                  entry.media[0].altText,
                  entry.media[0].caption,
                  entry.dateLabel,
                  "4/3"
                ),
                url: entry.media[0].url,
              }
            : undefined,
        }))
      : undefined;

  return (
    <AboutView
      data={{
        name: profile?.name,
        biography: profile?.biography,
        portraitSlot,
        resumeUrl: profile?.resumeUrl,
        timeline,
      }}
    />
  );
}

export function DynamicAboutView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedAboutView />;
  }
  return <AboutView />;
}
