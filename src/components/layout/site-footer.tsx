"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { SITE_CONFIG } from "@/config/site";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Container } from "@/components/ui/container";
import {
  extractSocialLinks,
  formatWhatsappHref,
  type PublicSocialLinks,
} from "@/features/shared/public-helpers";

interface FooterViewProps {
  displayName?: string;
  headline?: string;
  publicEmail?: string;
  whatsapp?: string;
  socials?: PublicSocialLinks;
  learningEnabled?: boolean;
}

function FooterView({
  displayName = SITE_CONFIG.ownerDisplayName,
  headline = SITE_CONFIG.ownerRoleSummary,
  publicEmail,
  whatsapp,
  socials = {},
  learningEnabled = true,
}: FooterViewProps) {
  const currentYear = 2026;
  const navLinks = [...SITE_CONFIG.primaryNav, SITE_CONFIG.contactCta].filter(
    (item) => (item.href === "/learning" ? learningEnabled : true)
  );

  const socialEntries = [
    { label: "GitHub", href: socials.github },
    { label: "LinkedIn", href: socials.linkedin },
    { label: "X", href: socials.x },
    { label: "Instagram", href: socials.instagram },
    { label: "YouTube", href: socials.youtube },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="border-t border-line bg-surface/60 py-12 text-sm text-muted">
      <Container>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-2">
            <p className="font-display text-base font-semibold text-ink">
              {displayName}
            </p>
            <p className="text-sm text-muted">{headline}</p>
            <p className="text-xs text-muted">{SITE_CONFIG.universitySummary}</p>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-ink">Navigation</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-ink">Connect</p>
            <div className="flex flex-wrap gap-3 text-xs">
              {publicEmail ? (
                <a
                  href={`mailto:${publicEmail}`}
                  className="font-medium text-ink hover:text-accent"
                >
                  {publicEmail}
                </a>
              ) : null}
              {whatsapp ? (
                <a
                  href={formatWhatsappHref(whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink hover:text-accent"
                >
                  WhatsApp
                </a>
              ) : null}
              {socialEntries.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
            </div>
            {!publicEmail && !whatsapp && socialEntries.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted">
                Direct email, WhatsApp, and social profile links will appear
                here once confirmed by the owner or published from the CMS.
              </p>
            ) : null}
            <Link
              href="/contact"
              className="inline-flex text-sm font-medium text-accent hover:underline"
            >
              Send a message →
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Personal Portfolio. Built with Next.js &amp; Convex.</p>
          <p>{SITE_CONFIG.flagshipProjectSummary}</p>
        </div>
      </Container>
    </footer>
  );
}

function ConnectedSiteFooter() {
  const profile = useQuery(api.profile.getPublicProfile);
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const { socials, learningEnabled } = extractSocialLinks(settings);

  return (
    <FooterView
      displayName={profile?.name || SITE_CONFIG.ownerDisplayName}
      headline={profile?.headline || SITE_CONFIG.ownerRoleSummary}
      publicEmail={profile?.publicEmail}
      whatsapp={profile?.whatsapp}
      socials={socials}
      learningEnabled={learningEnabled}
    />
  );
}

/**
 * Shared public site footer wired to live Convex profile and social settings.
 */
export function SiteFooter() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedSiteFooter />;
  }
  return <FooterView />;
}
