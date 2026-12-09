"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Box, RotateCcw } from "lucide-react";
import type { DisciplineItem, ProjectSummary } from "@/types/portfolio";
import { cn } from "@/lib/cn";
import { useStudioStore } from "@/store/studio-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StudioFallback } from "@/three/fallbacks/studio-fallback";

const LazyDigitalStudioCanvas = dynamic(
  () => import("@/three/scenes/digital-studio-canvas"),
  { ssr: false }
);

const emptySubscribe = () => () => {};

function checkWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface DigitalStudioSectionProps {
  disciplines: DisciplineItem[];
  projects: ProjectSummary[];
}

/**
 * Interactive 3D Digital Studio paired with accessible DOM controls,
 * bounded camera presets, mobile quality scaling, and non-WebGL fallback.
 */
export function DigitalStudioSection({
  disciplines,
  projects,
}: DigitalStudioSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const webglSupported = useSyncExternalStore(
    emptySubscribe,
    checkWebGLAvailable,
    () => false
  );

  const selectedDiscipline = useStudioStore((s) => s.selectedDiscipline);
  const hoveredTarget = useStudioStore((s) => s.hoveredTarget);
  const qualityMode = useStudioStore((s) => s.qualityMode);
  const reducedMotion = useStudioStore((s) => s.reducedMotion);
  const selectDiscipline = useStudioStore((s) => s.selectDiscipline);
  const resetOverview = useStudioStore((s) => s.resetOverview);
  const setQualityMode = useStudioStore((s) => s.setQualityMode);
  const setReducedMotion = useStudioStore((s) => s.setReducedMotion);

  // Sync reduced-motion and mobile quality tier via browser event subscriptions
  useEffect(() => {
    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const syncMotion = () => setReducedMotion(Boolean(motionQuery?.matches));
    syncMotion();
    motionQuery?.addEventListener("change", syncMotion);

    const syncViewport = () =>
      setQualityMode(window.innerWidth < 768 ? "mobile" : "high");
    syncViewport();
    window.addEventListener("resize", syncViewport);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      motionQuery?.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", syncViewport);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [setQualityMode, setReducedMotion]);

  // Pause rendering when canvas scrolls out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Support Escape key to return camera smoothly to overview
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selectedDiscipline !== null) {
        resetOverview();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetOverview, selectedDiscipline]);

  const activeDiscipline =
    disciplines.find((d) => d.slug === selectedDiscipline) ?? null;

  const relatedProjects = activeDiscipline
    ? projects
        .filter((project) =>
          project.technologies.some((tech) =>
            activeDiscipline.technologies.includes(tech)
          )
        )
        .slice(0, 3)
    : [];

  return (
    <section ref={containerRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
            <Box className="h-4 w-4" aria-hidden="true" />
            Interactive 3D Digital Studio
          </span>
          <Badge variant="outline">
            {webglSupported ? `WebGL (${qualityMode})` : "HTML Accessible Mode"}
          </Badge>
          {reducedMotion ? (
            <Badge variant="neutral">Reduced Motion</Badge>
          ) : null}
        </div>

        {selectedDiscipline ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => resetOverview()}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Overview (Esc)
          </Button>
        ) : null}
      </div>

      {/* Accessible DOM / Keyboard Selector Strip */}
      <div
        role="group"
        aria-label="Select a discipline node in the 3D studio"
        className="flex flex-wrap gap-2"
      >
        {disciplines.map((discipline) => {
          const active = selectedDiscipline === discipline.slug;
          return (
            <button
              key={discipline.slug}
              type="button"
              aria-pressed={active}
              onClick={() => selectDiscipline(discipline.slug)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-canvas text-ink hover:bg-surface"
              )}
            >
              {discipline.name}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {webglSupported ? (
            <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-line bg-surface sm:h-[400px]">
              <LazyDigitalStudioCanvas isActive={inView && tabVisible} />
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-canvas/90 px-3 py-1.5 text-xs text-muted shadow-xs backdrop-blur-xs">
                {hoveredTarget === "center"
                  ? "Studio Core active — select any node to inspect"
                  : hoveredTarget
                    ? `Click to focus ${
                        disciplines.find((d) => d.slug === hoveredTarget)?.name ??
                        hoveredTarget
                      }`
                    : "Click any 3D node or use buttons above · Scroll stays free"}
              </div>
            </div>
          ) : (
            <StudioFallback
              disciplines={disciplines}
              selectedSlug={selectedDiscipline}
              onSelect={(slug) => selectDiscipline(slug)}
            />
          )}
        </div>

        <Card className="flex flex-col justify-between gap-5 lg:col-span-5">
          {activeDiscipline ? (
            <>
              <div className="space-y-3">
                <Badge variant="accent">Focused Discipline</Badge>
                <h2 className="font-display text-2xl font-bold text-ink">
                  {activeDiscipline.name}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {activeDiscipline.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeDiscipline.focusAreas.map((area) => (
                    <Badge key={area} variant="neutral">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-4 border-t border-line pt-4">
                {activeDiscipline.technologies.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Technologies
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDiscipline.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {relatedProjects.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Related Work
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {relatedProjects.map((proj) => (
                        <Link
                          key={proj.slug}
                          href={`/projects/${proj.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                        >
                          {proj.title}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="my-auto space-y-3">
              <Badge variant="neutral">Studio Overview</Badge>
              <h2 className="font-display text-2xl font-bold text-ink">
                Select a Discipline Node
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Pass your pointer over the center core or any of the six spatial
                nodes to preview technological highlights, then click or press a
                discipline button above to focus the camera and inspect stack
                details.
              </p>
              <p className="text-xs text-muted">
                Keyboard: Tab through discipline pills, press Enter to focus, and
                Escape to return to overview.
              </p>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
