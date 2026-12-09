"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "convex/react";
import { Layers, Menu, Moon, Sun, X } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import {
  useThemeConfig,
  useVisitorColorMode,
} from "@/components/providers/theme-provider";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { extractSocialLinks } from "@/features/shared/public-helpers";

interface HeaderViewProps {
  brandName?: string;
  learningEnabled?: boolean;
}

function HeaderView({
  brandName = SITE_CONFIG.brandWordmark,
  learningEnabled = true,
}: HeaderViewProps) {
  const pathname = usePathname();
  const theme = useThemeConfig();
  const { colorMode, toggleColorMode, glassMode, toggleGlassMode } =
    useVisitorColorMode();
  const isAgentic = theme.layoutMode === "agentic-dark";
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = SITE_CONFIG.primaryNav.filter((item) =>
    item.href === "/learning" ? learningEnabled : true
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (isAgentic) {
    return (
      <header className="sticky top-0 z-40 px-4 pt-3 pb-2">
        <div className="mx-auto flex max-w-fit items-center justify-between gap-2 rounded-full border border-white/15 bg-[#121218]/90 px-3 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md">
          <Link
            href="/"
            className="flex items-center gap-2 pr-1 text-sm font-bold text-white"
            onClick={() => setMobileOpen(false)}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-black text-white shadow-[0_0_16px_rgba(255,45,45,0.65)]"
            >
              {brandName.charAt(0).toUpperCase()}
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-white text-slate-950"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={toggleGlassMode}
              aria-pressed={glassMode}
              aria-label={glassMode ? "Disable glassmorphic UI" : "Enable glassmorphic UI"}
              title={glassMode ? "Glassmorphic ON" : "Switch to Glassmorphic"}
              className={cn(
                "inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors",
                glassMode
                  ? "border-accent bg-accent text-white"
                  : "border-white/15 text-slate-200 hover:bg-white/10 hover:text-white"
              )}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={colorMode === "dark" ? "Light mode" : "Dark mode"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              {colorMode === "dark" ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <Link
              href={SITE_CONFIG.contactCta.href}
              className="ml-1 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              {SITE_CONFIG.contactCta.label}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleGlassMode}
              aria-pressed={glassMode}
              aria-label={glassMode ? "Disable glassmorphic UI" : "Enable glassmorphic UI"}
              title={glassMode ? "Glassmorphic ON" : "Switch to Glassmorphic"}
              className={cn(
                "inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors",
                glassMode
                  ? "border-accent bg-accent text-white"
                  : "border-white/15 text-slate-200 hover:bg-white/10 hover:text-white"
              )}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
            >
              {colorMode === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div
            id="mobile-primary-nav"
            className="mx-auto mt-2 max-w-xs rounded-2xl border border-white/15 bg-[#121218]/95 p-3 shadow-xl backdrop-blur-md md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-white text-slate-950"
                        : "text-slate-200 hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href={SITE_CONFIG.contactCta.href}
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-xl bg-accent px-3 py-2 text-center text-sm font-semibold text-white"
              >
                {SITE_CONFIG.contactCta.label}
              </Link>
            </nav>
          </div>
        ) : null}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-ink"
          onClick={() => setMobileOpen(false)}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-sm font-bold text-accent"
          >
            {brandName.charAt(0).toUpperCase()}
          </span>
          <span className="font-display">{brandName}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-muted hover:bg-surface hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={toggleGlassMode}
            aria-pressed={glassMode}
            aria-label={glassMode ? "Disable glassmorphic UI" : "Enable glassmorphic UI"}
            title={glassMode ? "Glassmorphic ON" : "Switch to Glassmorphic"}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
              glassMode
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface text-ink hover:bg-accent-soft hover:text-accent"
            )}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Glass</span>
          </button>
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={
              colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={colorMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:bg-accent-soft hover:text-accent"
          >
            {colorMode === "dark" ? (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
          <ButtonLink href={SITE_CONFIG.contactCta.href} size="sm">
            {SITE_CONFIG.contactCta.label}
          </ButtonLink>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={toggleGlassMode}
            aria-pressed={glassMode}
            aria-label={glassMode ? "Disable glassmorphic UI" : "Enable glassmorphic UI"}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
              glassMode
                ? "border-accent bg-accent text-white"
                : "border-line text-ink hover:bg-surface"
            )}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={
              colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-surface"
          >
            {colorMode === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-surface"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        <div
          id="mobile-primary-nav"
          className="border-t border-line bg-canvas px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-muted hover:bg-surface hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                href={SITE_CONFIG.contactCta.href}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover"
              >
                {SITE_CONFIG.contactCta.label}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function ConnectedSiteHeader() {
  const profile = useQuery(api.profile.getPublicProfile);
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const { learningEnabled } = extractSocialLinks(settings);

  return (
    <HeaderView
      brandName={profile?.name || SITE_CONFIG.brandWordmark}
      learningEnabled={learningEnabled}
    />
  );
}

/**
 * Primary public navigation bar with responsive mobile menu and live CMS toggles.
 */
export function SiteHeader() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedSiteHeader />;
  }
  return <HeaderView />;
}
