"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { Check, Palette, RotateCcw, Sparkles, Wand2, Zap } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import {
  DEFAULT_THEME,
  DEFAULT_THUNDER_EFFECTS,
  FRAME_STYLE_LABELS,
  generateHarmonyFromAccent,
  THEME_PRESETS,
  type FrameStyle,
  type LayoutMode,
  type ThemeCategory,
  type ThunderFigureMode,
  type WebsiteThemeConfig,
} from "@/config/themes";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";
import {
  cacheLiveTheme,
  parseThemeFromSettings,
  setLocalPreviewTheme,
} from "@/components/providers/theme-provider";
import { GreetingCardStudio } from "@/components/shared/greeting-card-studio";
import { ChristmasCenterpiece } from "@/components/effects/christmas-scene-overlay";

const CATEGORY_TABS: { label: string; value: "all" | ThemeCategory }[] = [
  { label: "All Templates", value: "all" },
  { label: "Christmas", value: "christmas" },
  { label: "Easter", value: "easter" },
  { label: "Muslim Day / Eid", value: "eid" },
  { label: "Cultural & Milestones", value: "cultural" },
  { label: "Editorial Colors", value: "editorial" },
];

interface ThemesEditorProps {
  initialTheme: WebsiteThemeConfig;
  isLiveBackend: boolean;
  onApplyTheme: (theme: WebsiteThemeConfig) => Promise<void>;
}

function ThemesEditor({
  initialTheme,
  isLiveBackend,
  onApplyTheme,
}: ThemesEditorProps) {
  const [draft, setDraft] = useState<WebsiteThemeConfig>(initialTheme);
  const [categoryFilter, setCategoryFilter] = useState<"all" | ThemeCategory>("all");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const visiblePresets = THEME_PRESETS.filter((preset) => {
    if (categoryFilter !== "all" && preset.category !== categoryFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        preset.name.toLowerCase().includes(q) ||
        (preset.occasionBanner ?? "").toLowerCase().includes(q) ||
        preset.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      await onApplyTheme(draft);
      setBanner({
        tone: isLiveBackend ? "success" : "info",
        message: isLiveBackend
          ? `Applied "${draft.name}" to the live public website.`
          : `Previewing "${draft.name}" in this browser! Open the Public Site link to view the full site in this theme. Connect Convex & Clerk to publish globally.`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to apply theme.",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateColor = (
    key: keyof WebsiteThemeConfig["colors"],
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      id: "custom-theme",
      colors: {
        ...prev.colors,
        [key]: value.toUpperCase(),
      },
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Themes, Holiday Frames &amp; Colors
          </h2>
          <p className="mt-1 text-sm text-muted">
            Switch between Christmas, Easter, Muslim Day / Eid, cultural, and
            editorial templates—or customize any color and border frame to
            transform the entire public website.
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            setDraft(DEFAULT_THEME);
            await onApplyTheme(DEFAULT_THEME);
            setBanner({
              tone: "info",
              message: "Reset to Default Editorial Blue.",
            });
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Default
        </Button>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      {/* Customizer + Live Preview */}
      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Palette className="h-4 w-4 text-accent" aria-hidden="true" />
                Color &amp; Frame Studio
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  const harmony = generateHarmonyFromAccent(draft.colors.accent);
                  setDraft((prev) => ({
                    ...prev,
                    id: "custom-harmony",
                    name: prev.name || "Custom Harmony",
                    colors: harmony,
                  }));
                }}
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                Generate Matching Palette
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <AdminField id="theme-name" label="Active Theme Label">
                <AdminInput
                  id="theme-name"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </AdminField>

              <AdminField id="theme-layout-mode" label="Website GUI Layout">
                <AdminSelect
                  id="theme-layout-mode"
                  value={draft.layoutMode ?? "editorial"}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      layoutMode: e.target.value as LayoutMode,
                    }))
                  }
                >
                  <option value="editorial">Editorial Studio (Classic / Holiday)</option>
                  <option value="agentic-dark">Agentic Build · Viral Dark Studio</option>
                  <option value="magazine-cutout">Editorial Magazine · Cutout Over PORTFOLIO</option>
                </AdminSelect>
              </AdminField>

              <AdminField id="theme-frame" label="Website Frame Style">
                <AdminSelect
                  id="theme-frame"
                  value={draft.frameStyle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      frameStyle: e.target.value as FrameStyle,
                    }))
                  }
                >
                  {Object.entries(FRAME_STYLE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </AdminSelect>
              </AdminField>
            </div>

              <AdminField
                id="theme-banner"
                label="Optional Seasonal / Occasion Banner"
                hint="Shown cleanly above the top navigation bar (leave blank to hide)."
              >
                <AdminInput
                  id="theme-banner"
                  value={draft.occasionBanner ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      occasionBanner: e.target.value,
                    }))
                  }
                  placeholder="e.g. Merry Christmas · Eid Mubarak · Happy Easter"
                />
              </AdminField>

              <label className="flex items-center gap-2.5 rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(draft.glassMode)}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      glassMode: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-accent"
                />
                Enable Glassmorphic UI Mode (frosted glass cards &amp; translucent surfaces across the whole site)
              </label>

            <div className="grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["accent", "Accent / Buttons"],
                  ["canvas", "Page Canvas"],
                  ["surface", "Surface Cards"],
                  ["ink", "Primary Text"],
                  ["accentSoft", "Soft Highlight"],
                  ["border", "Borders & Lines"],
                ] as const
              ).map(([colorKey, label]) => (
                <div key={colorKey} className="space-y-1.5">
                  <label
                    htmlFor={`color-${colorKey}`}
                    className="block text-xs font-medium text-ink"
                  >
                    {label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`color-${colorKey}`}
                      type="color"
                      value={draft.colors[colorKey]}
                      onChange={(e) => updateColor(colorKey, e.target.value)}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-line bg-canvas p-0.5"
                    />
                    <AdminInput
                      aria-label={`${label} hex value`}
                      value={draft.colors[colorKey]}
                      onChange={(e) => updateColor(colorKey, e.target.value)}
                      className="h-9 font-mono text-xs uppercase"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 rounded-xl border border-line bg-surface/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-accent" aria-hidden="true" />
                  <h4 className="font-display text-sm font-semibold text-ink">
                    3D Thunder &amp; Hologram Effects Template
                  </h4>
                </div>
                <Badge
                  variant={
                    (draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled
                      ? "accent"
                      : "neutral"
                  }
                >
                  {(draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled
                    ? "Active"
                    : "Removed / Off"}
                </Badge>
              </div>
              <p className="text-xs text-muted">
                Toggle lightning cracks, sparks, and skull/robot photo holograms
                on or off across the entire website anytime.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={
                      (draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled
                    }
                    onChange={(e) => {
                      const nextEnabled = e.target.checked;
                      setDraft((prev) => ({
                        ...prev,
                        thunderEffects: {
                          ...(prev.thunderEffects ?? DEFAULT_THUNDER_EFFECTS),
                          enabled: nextEnabled,
                          globalSparks: nextEnabled
                            ? (prev.thunderEffects?.globalSparks ?? true)
                            : false,
                        },
                      }));
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                  Enable photo thunder &amp; skull/robot reveal
                </label>

                <label className="flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={
                      (draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS)
                        .globalSparks
                    }
                    disabled={
                      !(draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled
                    }
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        thunderEffects: {
                          ...(prev.thunderEffects ?? DEFAULT_THUNDER_EFFECTS),
                          globalSparks: e.target.checked,
                        },
                      }))
                    }
                    className="h-4 w-4 accent-accent"
                  />
                  Site-wide click lightning &amp; spark trail
                </label>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3">
                <AdminField
                  id="thunder-figure-mode"
                  label="Photo Hologram Style"
                >
                  <AdminSelect
                    id="thunder-figure-mode"
                    value={
                      (draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS)
                        .figureMode
                    }
                    disabled={
                      !(draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled
                    }
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        thunderEffects: {
                          ...(prev.thunderEffects ?? DEFAULT_THUNDER_EFFECTS),
                          figureMode: e.target.value as ThunderFigureMode,
                        },
                      }))
                    }
                  >
                    <option value="auto">Auto (Alternating Skull &amp; Robot)</option>
                    <option value="skull">Skull Hologram Only</option>
                    <option value="robot">Robot Hologram Only</option>
                    <option value="hacker">Hacker at Laptop Hologram</option>
                  </AdminSelect>
                </AdminField>

                {(draft.thunderEffects ?? DEFAULT_THUNDER_EFFECTS).enabled ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        thunderEffects: {
                          ...(prev.thunderEffects ?? DEFAULT_THUNDER_EFFECTS),
                          enabled: false,
                          globalSparks: false,
                        },
                      }))
                    }
                  >
                    Remove Thunder Effects
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        thunderEffects: {
                          ...(prev.thunderEffects ?? DEFAULT_THUNDER_EFFECTS),
                          enabled: true,
                          globalSparks: true,
                        },
                      }))
                    }
                  >
                    Turn Thunder Effects On
                  </Button>
                )}
              </div>
            </div>

            <Button type="submit" disabled={saving}>
              <Check className="h-4 w-4" aria-hidden="true" />
              {saving
                ? "Applying..."
                : isLiveBackend
                  ? "Apply & Publish Theme to Website"
                  : "Apply Theme Preview"}
            </Button>
          </form>
        </Card>

        {/* Live Website Mini-Preview */}
        <Card className="space-y-3 bg-surface/70 lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Live Site Frame Preview
            </p>
            <Badge variant="outline">{draft.frameStyle}</Badge>
          </div>

          <div
            style={{
              backgroundColor: draft.colors.canvas,
              color: draft.colors.ink,
              borderColor:
                draft.frameStyle === "none"
                  ? draft.colors.border
                  : draft.colors.accent,
            }}
            className={cn(
              "overflow-hidden rounded-xl border transition-all",
              draft.frameStyle === "double-frame" && "border-4 border-double",
              draft.frameStyle === "festive-ribbon" && "border-4",
              draft.frameStyle === "crescent-gold" && "border-4",
              draft.frameStyle === "editorial-border" && "border-t-4"
            )}
          >
            {draft.category === "christmas" ? (
              <ChristmasCenterpiece
                compact
                bannerText={draft.occasionBanner}
                className="rounded-none border-b"
              />
            ) : draft.occasionBanner ? (
              <div
                style={{
                  backgroundColor: draft.colors.accentSoft,
                  color: draft.colors.accent,
                }}
                className="px-3 py-1.5 text-center text-[11px] font-semibold"
              >
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {draft.occasionBanner}
                </span>
              </div>
            ) : null}

            <div className="space-y-4 p-5">
              <div
                style={{ borderColor: draft.colors.border }}
                className="flex items-center justify-between border-b pb-3 text-xs"
              >
                <span className="font-display font-bold">Portfolio</span>
                <span
                  style={{
                    backgroundColor: draft.colors.accent,
                    color: "#FFFFFF",
                  }}
                  className="rounded-md px-2.5 py-1 text-[11px] font-medium"
                >
                  Contact
                </span>
              </div>

              <div className="space-y-2">
                <span
                  style={{
                    backgroundColor: draft.colors.accentSoft,
                    color: draft.colors.accent,
                  }}
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                >
                  {draft.name}
                </span>
                <p className="font-display text-base font-bold leading-snug">
                  Software Engineering &amp; Digital Craft
                </p>
                <p
                  style={{ color: draft.colors.muted }}
                  className="text-xs leading-relaxed"
                >
                  Colors, buttons, cards, and borders update across the entire
                  public website.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: draft.colors.surface,
                  borderColor: draft.colors.border,
                }}
                className="rounded-lg border p-3 text-xs"
              >
                <p className="font-semibold">Vektolux · Featured Project</p>
                <p style={{ color: draft.colors.muted }} className="mt-0.5">
                  Surface card tint &amp; border preview
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Template Gallery */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <Button
                key={tab.value}
                type="button"
                size="sm"
                variant={categoryFilter === tab.value ? "primary" : "secondary"}
                onClick={() => setCategoryFilter(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="w-full max-w-xs">
            <AdminInput
              aria-label="Search theme templates"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Christmas, Easter, Eid, colors..."
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePresets.map((preset) => {
            const isSelected = draft.id === preset.id;
            return (
              <Card
                key={preset.id}
                className={cn(
                  "flex flex-col justify-between gap-4 p-4 transition-all",
                  isSelected && "ring-2 ring-accent"
                )}
              >
                <div className="space-y-3">
                  <div className="flex h-8 overflow-hidden rounded-lg border border-line">
                    <span
                      className="flex-1"
                      style={{ backgroundColor: preset.colors.canvas }}
                      title="Canvas"
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: preset.colors.surface }}
                      title="Surface"
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: preset.colors.accentSoft }}
                      title="Soft Accent"
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: preset.colors.accent }}
                      title="Accent"
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: preset.colors.ink }}
                      title="Ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-ink">
                        {preset.name}
                      </h3>
                    </div>
                    <p className="text-xs text-muted">
                      {FRAME_STYLE_LABELS[preset.frameStyle]}
                    </p>
                    {preset.occasionBanner ? (
                      <Badge variant="accent" className="mt-1">
                        {preset.occasionBanner}
                      </Badge>
                    ) : null}
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={isSelected ? "primary" : "secondary"}
                  onClick={() => setDraft(preset)}
                >
                  {isSelected ? "Loaded in Studio" : "Select Template"}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>

      <GreetingCardStudio />
    </div>
  );
}

export function ConnectedThemesPanel() {
  const settings = useQuery(api.siteSettings.listAdminSiteSettings);
  const upsertTheme = useMutation(api.siteSettings.upsertThemeConfig);

  if (settings === undefined) {
    return (
      <Card>
        <p className="text-sm text-muted">Loading themes &amp; templates...</p>
      </Card>
    );
  }

  const activeTheme = parseThemeFromSettings(settings) ?? DEFAULT_THEME;

  return (
    <ThemesEditor
      key={activeTheme.id}
      initialTheme={activeTheme}
      isLiveBackend={true}
      onApplyTheme={async (theme) => {
        await upsertTheme({
          id: theme.id,
          name: theme.name,
          category: theme.category,
          frameStyle: theme.frameStyle,
          layoutMode: theme.layoutMode ?? "editorial",
          glassMode: Boolean(theme.glassMode),
          occasionBanner: theme.occasionBanner,
          colors: theme.colors,
          thunderEffects: theme.thunderEffects ?? DEFAULT_THUNDER_EFFECTS,
        });
        cacheLiveTheme(theme, true);
      }}
    />
  );
}

export function PreviewThemesPanel() {
  return (
    <ThemesEditor
      initialTheme={DEFAULT_THEME}
      isLiveBackend={false}
      onApplyTheme={async (theme) => {
        setLocalPreviewTheme(theme);
      }}
    />
  );
}
