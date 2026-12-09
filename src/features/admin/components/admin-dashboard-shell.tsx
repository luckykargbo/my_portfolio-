"use client";

import { useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  History,
  Home,
  Images,
  Inbox,
  LayoutDashboard,
  Menu,
  Palette,
  Settings,
  Sliders,
  Upload,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ADMIN_SECTIONS, type AdminTabId } from "@/features/admin/types";
import { OverviewPanel } from "@/features/admin/panels/overview-panel";
import { ProfilePanel } from "@/features/admin/panels/profile-panel";
import { HomepagePanel } from "@/features/admin/panels/homepage-panel";
import { ProjectsPanel } from "@/features/admin/panels/projects-panel";
import { AlbumsPanel } from "@/features/admin/panels/albums-panel";
import { MediaPanel } from "@/features/admin/panels/media-panel";
import { SkillsPanel } from "@/features/admin/panels/skills-panel";
import { ResourcesPanel } from "@/features/admin/panels/resources-panel";
import { InboxPanel } from "@/features/admin/panels/inbox-panel";
import { SettingsPanel } from "@/features/admin/panels/settings-panel";
import { AuditPanel } from "@/features/admin/panels/audit-panel";
import {
  ConnectedThemesPanel,
  PreviewThemesPanel,
} from "@/features/admin/panels/themes-panel";

const SECTION_ICONS: Record<AdminTabId, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  themes: Palette,
  profile: User,
  homepage: Home,
  projects: FolderKanban,
  albums: Images,
  media: Upload,
  skills: Sliders,
  resources: BookOpen,
  inbox: Inbox,
  settings: Settings,
  audit: History,
};

const MOBILE_BOTTOM_TABS: { id: AdminTabId; shortLabel: string }[] = [
  { id: "overview", shortLabel: "Home" },
  { id: "themes", shortLabel: "Themes" },
  { id: "projects", shortLabel: "Projects" },
  { id: "media", shortLabel: "Media" },
  { id: "settings", shortLabel: "Settings" },
];

interface AdminDashboardShellProps {
  adminEmail: string;
  adminRole: "owner" | "editor";
  isPreviewMode?: boolean;
  onExitPreview?: () => void;
}

/**
 * Owner-operated CMS workspace with a dedicated mobile drawer, mobile bottom
 * quick-bar, and overflow-safe responsive layout.
 */
export function AdminDashboardShell({
  adminEmail,
  adminRole,
  isPreviewMode = false,
  onExitPreview,
}: AdminDashboardShellProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>(
    isPreviewMode ? "themes" : "overview"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection =
    ADMIN_SECTIONS.find((s) => s.id === activeTab) ?? ADMIN_SECTIONS[0];
  const ActiveIcon = SECTION_ICONS[activeTab];

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-surface pb-20 lg:pb-0">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open CMS navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-accent-soft hover:text-accent lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="truncate font-display text-sm font-bold text-ink sm:text-base">
              Portfolio CMS
            </span>
            <Badge variant="accent" className="shrink-0 text-[10px] sm:text-xs">
              {isPreviewMode ? "Preview" : adminRole}
            </Badge>
            <span className="hidden truncate text-xs text-muted md:inline">
              {adminEmail}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-accent-soft hover:text-accent sm:border-0 sm:bg-transparent sm:p-0 sm:text-sm sm:text-muted"
            >
              <span className="hidden sm:inline">Public Site</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {isPreviewMode && onExitPreview ? (
              <button
                type="button"
                onClick={onExitPreview}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface"
              >
                Setup
              </button>
            ) : (
              <UserButton />
            )}
          </div>
        </div>

        {/* Mobile Active Section Bar */}
        <div className="flex items-center justify-between gap-2 border-t border-line bg-surface/70 px-3 py-2 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <ActiveIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {activeSection.label}
              </p>
              <p className="truncate text-[11px] text-muted">
                {activeSection.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="shrink-0 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-accent"
          >
            All 12 Modules
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="CMS navigation drawer"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[86%] max-w-xs flex-col bg-canvas shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-ink">
                  CMS Modules (12)
                </p>
                <p className="truncate text-[11px] text-muted">{adminEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close CMS navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink hover:bg-surface"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile CMS sections"
              className="flex-1 space-y-1 overflow-y-auto p-3"
            >
              {ADMIN_SECTIONS.map((section) => {
                const Icon = SECTION_ICONS[section.id];
                const selected = activeTab === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => handleSelectTab(section.id)}
                    aria-current={selected ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      selected
                        ? "bg-accent-soft font-semibold text-accent ring-1 ring-accent/25"
                        : "text-ink hover:bg-surface"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          selected ? "text-accent" : "text-muted"
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm">
                          {section.label}
                        </span>
                        <span className="block truncate text-[11px] font-normal text-muted">
                          {section.description}
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 opacity-50"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}

      {/* Main Responsive Workspace */}
      <div className="mx-auto grid max-w-7xl gap-6 px-3 py-5 sm:px-6 sm:py-8 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="CMS sections"
            className="sticky top-24 flex flex-col gap-1.5"
          >
            {ADMIN_SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.id];
              const selected = activeTab === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => handleSelectTab(section.id)}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "flex items-start gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors",
                    selected
                      ? "bg-canvas font-semibold text-accent shadow-xs ring-1 ring-line"
                      : "text-muted hover:bg-canvas/70 hover:text-ink"
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      selected ? "text-accent" : "text-muted"
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm">{section.label}</span>
                    <span className="block text-xs font-normal text-muted">
                      {section.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel Content (min-w-0 prevents horizontal mobile overflow) */}
        <main className="min-w-0 lg:col-span-9">
          {isPreviewMode ? (
            activeTab === "themes" ? (
              <PreviewThemesPanel />
            ) : (
              <Card className="space-y-4">
                <Badge variant="neutral">Local Setup Preview Mode</Badge>
                <h2 className="font-display text-xl font-bold text-ink">
                  {activeSection.label}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  This module reads and saves live records in Convex once your{" "}
                  <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
                    .env.local
                  </code>{" "}
                  keys for Convex and Clerk are configured. You can try the{" "}
                  <strong>Themes &amp; Templates</strong> studio right now in
                  this browser using the Themes &amp; Templates tab.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectTab("themes")}
                  className="inline-flex rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
                >
                  Open Themes &amp; Templates Studio
                </button>
              </Card>
            )
          ) : (
            <>
              {activeTab === "overview" ? (
                <OverviewPanel onSelectTab={handleSelectTab} />
              ) : null}
              {activeTab === "themes" ? <ConnectedThemesPanel /> : null}
              {activeTab === "profile" ? <ProfilePanel /> : null}
              {activeTab === "homepage" ? <HomepagePanel /> : null}
              {activeTab === "projects" ? <ProjectsPanel /> : null}
              {activeTab === "albums" ? <AlbumsPanel /> : null}
              {activeTab === "media" ? <MediaPanel /> : null}
              {activeTab === "skills" ? <SkillsPanel /> : null}
              {activeTab === "resources" ? <ResourcesPanel /> : null}
              {activeTab === "inbox" ? <InboxPanel /> : null}
              {activeTab === "settings" ? (
                <SettingsPanel currentRole={adminRole} />
              ) : null}
              {activeTab === "audit" ? <AuditPanel /> : null}
            </>
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick CMS navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-1 py-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6 gap-0.5">
          {MOBILE_BOTTOM_TABS.map((item) => {
            const Icon = SECTION_ICONS[item.id];
            const selected = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors",
                  selected ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-muted hover:text-ink"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
