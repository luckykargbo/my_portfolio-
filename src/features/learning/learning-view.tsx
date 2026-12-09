"use client";

import { useState } from "react";
import Link from "next/link";
import { usePaginatedQuery, useQuery } from "convex/react";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { SEED_LEARNING_RESOURCES } from "@/data/portfolio-seed";
import type { LearningResource } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { extractSocialLinks } from "@/features/shared/public-helpers";

interface LearningViewProps {
  resources?: LearningResource[];
  learningEnabled?: boolean;
  canLoadMore?: boolean;
  onLoadMore?: () => void;
}

/**
 * Lightweight, CMS-toggleable Learning & Resources hub (not an LMS).
 */
export function LearningView({
  resources = SEED_LEARNING_RESOURCES,
  learningEnabled = true,
  canLoadMore = false,
  onLoadMore,
}: LearningViewProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  if (!learningEnabled) {
    return (
      <div className="py-16 sm:py-24">
        <Container className="max-w-2xl">
          <Card className="space-y-4 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-ink">
              Learning Hub Is Currently Hidden
            </h1>
            <p className="text-sm text-muted">
              This optional section can be re-enabled at any time from Website
              Settings in the owner CMS.
            </p>
            <div className="pt-2">
              <Link
                href="/projects"
                className="text-sm font-medium text-accent hover:underline"
              >
                Explore Portfolio Projects →
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  const categories = [
    "All",
    ...Array.from(new Set(resources.map((r) => r.category))),
  ];
  const allTags = Array.from(new Set(resources.flatMap((r) => r.tags)));
  const normalized = query.trim().toLowerCase();

  const matching = resources.filter((item) => {
    if (selectedCategory !== "All" && item.category !== selectedCategory) {
      return false;
    }
    if (selectedTag && !item.tags.includes(selectedTag)) {
      return false;
    }
    if (!normalized) return true;
    return (
      item.title.toLowerCase().includes(normalized) ||
      item.summary.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      item.tags.some((tag) => tag.toLowerCase().includes(normalized))
    );
  });

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-10">
        <header className="space-y-4">
          <Badge variant="accent">Optional Learning Hub</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Tutorials, Walkthroughs &amp; Notes
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            A lightweight knowledge-sharing space for programming tutorials,
            project walkthroughs, and engineering documentation. Managed in the
            CMS and toggleable from Website Settings.
          </p>
        </header>

        <div className="space-y-4">
          <div className="max-w-md">
            <label htmlFor="learning-search" className="sr-only">
              Search learning resources
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="learning-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tutorials, tags, or topics..."
                className="h-11 w-full rounded-xl border border-line bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter resources by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-line bg-canvas text-muted hover:bg-surface hover:text-ink"
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Tag Chips */}
          {allTags.length > 0 ? (
            <div
              role="group"
              aria-label="Filter resources by tag"
              className="flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-medium text-muted">Tags:</span>
              {allTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTag(active ? null : tag)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      active
                        ? "bg-accent-soft text-accent ring-1 ring-accent/40"
                        : "bg-surface text-muted hover:text-ink"
                    )}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {matching.map((resource) => (
            <Card key={resource.slug} className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{resource.category}</Badge>
                  {resource.isPlaceholder ? (
                    <Badge variant="outline">Sample Note</Badge>
                  ) : null}
                </div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {resource.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {resource.summary}
                </p>
              </div>

              <div className="space-y-4 border-t border-line pt-4">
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
                <Link
                  href={`/learning/${resource.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Read resource
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {matching.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="h-7 w-7 text-muted" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-semibold text-ink">
              No resources match your current filters
            </p>
          </Card>
        ) : null}

        {canLoadMore && onLoadMore ? (
          <div>
            <Button variant="secondary" onClick={onLoadMore}>
              Load More Resources
            </Button>
          </div>
        ) : null}
      </Container>
    </div>
  );
}

function ConnectedLearningView() {
  const resourcesPage = usePaginatedQuery(
    api.resources.listPublishedResources,
    {},
    { initialNumItems: 30 }
  );
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const { learningEnabled } = extractSocialLinks(settings);

  const liveResources: LearningResource[] =
    resourcesPage.results.length > 0
      ? resourcesPage.results.map((r) => ({
          slug: r.slug,
          title: r.title,
          summary: r.summary,
          category: r.category,
          tags: r.tags,
          content: r.content.split(/\n{2,}/).filter(Boolean),
          status: r.status,
        }))
      : SEED_LEARNING_RESOURCES;

  return (
    <LearningView
      resources={liveResources}
      learningEnabled={learningEnabled}
      canLoadMore={resourcesPage.status === "CanLoadMore"}
      onLoadMore={() => resourcesPage.loadMore(30)}
    />
  );
}

export function DynamicLearningView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedLearningView />;
  }
  return <LearningView />;
}
