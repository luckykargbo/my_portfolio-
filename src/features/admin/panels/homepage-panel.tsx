"use client";

import { useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Doc, Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";

function HomepageForm({
  initialHomePage,
}: {
  initialHomePage: Doc<"homePage"> | null;
}) {
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 50 }
  );
  const upsertHomePage = useMutation(api.homePage.upsertHomePage);

  const [eyebrow, setEyebrow] = useState(
    initialHomePage?.eyebrow ?? "Software Engineering · Personal Portfolio"
  );
  const [headline, setHeadline] = useState(
    initialHomePage?.headline ??
      "Engineering reliable web, mobile, and human-centered digital systems."
  );
  const [intro, setIntro] = useState(
    initialHomePage?.intro ??
      "Third-year Software Engineering student at Limkokwing University and founder and sole developer of Vektolux."
  );
  const [heroMediaId, setHeroMediaId] = useState<string>(
    initialHomePage?.heroMediaId ?? ""
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(
    initialHomePage?.primaryCtaLabel ?? "Explore My Work"
  );
  const [primaryCtaHref, setPrimaryCtaHref] = useState(
    initialHomePage?.primaryCtaHref ?? "/projects"
  );
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(
    initialHomePage?.secondaryCtaLabel ?? "Contact Me"
  );
  const [secondaryCtaHref, setSecondaryCtaHref] = useState(
    initialHomePage?.secondaryCtaHref ?? "/contact"
  );
  const [visibility, setVisibility] = useState(
    initialHomePage?.sectionVisibility ?? {
      showFeaturedProjects: true,
      showDisciplines: true,
      showTechnologies: true,
      showGalleryPreview: true,
      showAboutPreview: true,
      showLearningPreview: true,
    }
  );

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const images = mediaPage.results.filter((m) => m.type === "image");
  const selectedHeroImage = images.find((img) => img._id === heroMediaId);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await upsertHomePage({
        eyebrow,
        headline,
        intro,
        heroMediaId: heroMediaId ? (heroMediaId as Id<"media">) : undefined,
        primaryCtaLabel,
        primaryCtaHref,
        secondaryCtaLabel,
        secondaryCtaHref,
        sectionVisibility: visibility,
      });
      setStatus({
        tone: "success",
        message: "Homepage settings saved and published.",
      });
    } catch (err) {
      setStatus({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Failed to update homepage.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {status ? <StatusBanner tone={status.tone} message={status.message} /> : null}

      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-5">
            <AdminField id="home-eyebrow" label="Hero Eyebrow">
              <AdminInput
                id="home-eyebrow"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                required
              />
            </AdminField>

            <AdminField id="home-headline" label="Hero Headline">
              <AdminTextarea
                id="home-headline"
                rows={2}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                required
              />
            </AdminField>

            <AdminField id="home-intro" label="Hero Introduction">
              <AdminTextarea
                id="home-intro"
                rows={3}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                required
              />
            </AdminField>

            <AdminField
              id="home-hero-media"
              label="Assigned Homepage Portrait"
              hint="Only published public images from your Media Library should be used on the public homepage."
            >
              <AdminSelect
                id="home-hero-media"
                value={heroMediaId}
                onChange={(e) => setHeroMediaId(e.target.value)}
              >
                <option value="">Default portrait slot</option>
                {images.map((img) => (
                  <option key={img._id} value={img._id}>
                    {img.title} ({img.status})
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField id="home-cta1-label" label="Primary CTA Label">
                <AdminInput
                  id="home-cta1-label"
                  value={primaryCtaLabel}
                  onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                />
              </AdminField>
              <AdminField id="home-cta1-href" label="Primary CTA Link">
                <AdminInput
                  id="home-cta1-href"
                  value={primaryCtaHref}
                  onChange={(e) => setPrimaryCtaHref(e.target.value)}
                />
              </AdminField>
              <AdminField id="home-cta2-label" label="Secondary CTA Label">
                <AdminInput
                  id="home-cta2-label"
                  value={secondaryCtaLabel}
                  onChange={(e) => setSecondaryCtaLabel(e.target.value)}
                />
              </AdminField>
              <AdminField id="home-cta2-href" label="Secondary CTA Link">
                <AdminInput
                  id="home-cta2-href"
                  value={secondaryCtaHref}
                  onChange={(e) => setSecondaryCtaHref(e.target.value)}
                />
              </AdminField>
            </div>

            <div className="space-y-2 rounded-xl border border-line bg-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Section Visibility
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["showFeaturedProjects", "Featured Projects"],
                    ["showDisciplines", "Six Disciplines"],
                    ["showTechnologies", "Technology Stack"],
                    ["showGalleryPreview", "Gallery Preview"],
                    ["showAboutPreview", "About Preview"],
                    ["showLearningPreview", "Learning Preview"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={visibility[key]}
                      onChange={(e) =>
                        setVisibility((prev) => ({
                          ...prev,
                          [key]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-accent"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save & Publish Homepage"}
            </Button>
          </form>
        </Card>

        <Card className="space-y-4 bg-surface/70 lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Hero Preview
            </p>
            <Badge variant="outline">Light Canvas</Badge>
          </div>
          <div className="space-y-3 rounded-xl border border-line bg-canvas p-5">
            <Badge variant="accent">{eyebrow}</Badge>
            <h3 className="font-display text-xl font-bold text-ink">
              {headline}
            </h3>
            <p className="text-xs leading-relaxed text-muted">{intro}</p>
            {selectedHeroImage?.url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={selectedHeroImage.url}
                alt={selectedHeroImage.altText}
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
            ) : (
              <div className="rounded-lg border border-dashed border-line bg-surface p-4 text-center text-xs text-muted">
                Portrait preview appears here once an image is selected
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white">
                {primaryCtaLabel}
              </span>
              <span className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink">
                {secondaryCtaLabel}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function HomepagePanel() {
  const homePage = useQuery(api.homePage.getAdminHomePage);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Homepage Editor &amp; Live Preview
        </h2>
        <p className="mt-1 text-sm text-muted">
          Swap your primary portrait, edit hero text, and toggle homepage sections without touching code.
        </p>
      </div>

      {homePage === undefined ? (
        <Card>
          <p className="text-sm text-muted">Loading homepage settings...</p>
        </Card>
      ) : (
        <HomepageForm
          key={homePage?._id ? `${homePage._id}-${homePage.updatedAt}` : "new"}
          initialHomePage={homePage}
        />
      )}
    </div>
  );
}
