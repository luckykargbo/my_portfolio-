"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { LearningResource, MediaSlotItem } from "@/types/portfolio";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MediaSlot } from "@/components/shared/media-slot";
import {
  buildMediaSlot,
  extractSocialLinks,
} from "@/features/shared/public-helpers";

interface ResourceDetailViewProps {
  resource: LearningResource;
  coverSlot?: MediaSlotItem;
}

export function ResourceDetailView({
  resource,
  coverSlot,
}: ResourceDetailViewProps) {
  return (
    <div className="py-14 sm:py-20">
      <Container className="max-w-3xl space-y-8">
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Learning Hub
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{resource.category}</Badge>
            {resource.isPlaceholder ? (
              <Badge variant="outline">Sample Note</Badge>
            ) : null}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {resource.title}
          </h1>
          <p className="text-base leading-relaxed text-muted">
            {resource.summary}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {resource.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {coverSlot ? <MediaSlot item={coverSlot} /> : null}

        <Card className="space-y-4 p-6 sm:p-8">
          {resource.content.map((paragraph, index) => (
            <p
              key={index}
              className="whitespace-pre-wrap text-sm leading-relaxed text-ink sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </Card>
      </Container>
    </div>
  );
}

function ConnectedResourceDetailView({
  slug,
  fallbackResource,
}: {
  slug: string;
  fallbackResource?: LearningResource;
}) {
  const live = useQuery(api.resources.getPublishedResourceBySlug, { slug });
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const { learningEnabled } = extractSocialLinks(settings);

  if (!learningEnabled) {
    return (
      <Container className="py-20 space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink">
          Learning Hub Is Currently Hidden
        </h1>
        <Link href="/" className="text-sm font-medium text-accent hover:underline">
          ← Return home
        </Link>
      </Container>
    );
  }

  if (live === undefined && !fallbackResource) {
    return (
      <Container className="py-20">
        <p className="text-sm text-muted">Loading resource...</p>
      </Container>
    );
  }

  if (live) {
    const coverSlot: MediaSlotItem | undefined = live.coverUrl
      ? {
          ...buildMediaSlot(
            `res-cover-${live._id}`,
            live.title,
            live.coverAlt,
            "",
            live.category,
            "16/10"
          ),
          url: live.coverUrl,
        }
      : undefined;

    return (
      <ResourceDetailView
        resource={{
          slug: live.slug,
          title: live.title,
          summary: live.summary,
          category: live.category,
          tags: live.tags,
          content: live.content.split(/\n{2,}/).filter(Boolean),
          status: live.status,
        }}
        coverSlot={coverSlot}
      />
    );
  }

  if (fallbackResource) {
    return <ResourceDetailView resource={fallbackResource} />;
  }

  return (
    <Container className="py-20 space-y-4">
      <h1 className="font-display text-2xl font-bold text-ink">
        Resource Not Found
      </h1>
      <Link href="/learning" className="text-sm font-medium text-accent hover:underline">
        ← Back to Learning Hub
      </Link>
    </Container>
  );
}

export function DynamicResourceDetailView({
  slug,
  fallbackResource,
}: {
  slug: string;
  fallbackResource?: LearningResource;
}) {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return (
      <ConnectedResourceDetailView
        slug={slug}
        fallbackResource={fallbackResource}
      />
    );
  }
  return fallbackResource ? (
    <ResourceDetailView resource={fallbackResource} />
  ) : null;
}
