"use client";

import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AdminTabId } from "@/features/admin/types";

interface OverviewPanelProps {
  onSelectTab: (tab: AdminTabId) => void;
}

export function OverviewPanel({ onSelectTab }: OverviewPanelProps) {
  const projectsPage = usePaginatedQuery(
    api.projects.listAdminProjects,
    {},
    { initialNumItems: 50 }
  );
  const albums = useQuery(api.albums.listAdminAlbums);
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 50 }
  );
  const technologies = useQuery(api.technologies.listAdminTechnologies);
  const messagesPage = usePaginatedQuery(
    api.contactMessages.listContactMessages,
    {},
    { initialNumItems: 50 }
  );
  const auditPage = usePaginatedQuery(
    api.auditEvents.listAuditEvents,
    {},
    { initialNumItems: 10 }
  );

  const publishedProjects = projectsPage.results.filter(
    (p) => p.status === "published"
  ).length;
  const draftProjects = projectsPage.results.filter(
    (p) => p.status === "draft"
  ).length;
  const publishedAlbums = (albums ?? []).filter(
    (a) => a.status === "published"
  ).length;
  const unreadMessages = messagesPage.results.filter(
    (m) => m.status === "unread"
  ).length;

  const stats: {
    label: string;
    value: string;
    detail: string;
    tab: AdminTabId;
  }[] = [
    {
      label: "Projects",
      value: String(projectsPage.results.length),
      detail: `${publishedProjects} published · ${draftProjects} drafts`,
      tab: "projects",
    },
    {
      label: "Photo Albums",
      value: String(albums?.length ?? 0),
      detail: `${publishedAlbums} published`,
      tab: "albums",
    },
    {
      label: "Media Assets",
      value: String(mediaPage.results.length),
      detail: "Convex Storage files",
      tab: "media",
    },
    {
      label: "Technologies",
      value: String(technologies?.length ?? 0),
      detail: `${(technologies ?? []).filter((t) => t.visible).length} visible`,
      tab: "skills",
    },
    {
      label: "Contact Inbox",
      value: String(unreadMessages),
      detail: "Unread messages",
      tab: "inbox",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Dashboard Overview
        </h2>
        <p className="mt-1 text-sm text-muted">
          Live snapshot of your portfolio content, media library, and incoming enquiries.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onSelectTab(stat.tab)}
            className="text-left transition-transform hover:-translate-y-0.5"
          >
            <Card className="h-full space-y-1.5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {stat.label}
              </p>
              <p className="font-display text-3xl font-bold text-ink">
                {stat.value}
              </p>
              <p className="text-xs text-accent">{stat.detail}</p>
            </Card>
          </button>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-ink">
            Recent Administrative Activity
          </h3>
          <button
            type="button"
            onClick={() => onSelectTab("audit")}
            className="text-xs font-medium text-accent hover:underline"
          >
            View full audit trail →
          </button>
        </div>

        {auditPage.results.length === 0 ? (
          <p className="text-sm text-muted">
            No administrative events recorded yet. Updates to profile, projects,
            albums, and settings appear here automatically.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {auditPage.results.slice(0, 6).map((event) => (
              <li
                key={event._id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">{event.entityType}</Badge>
                  <span className="font-medium text-ink">{event.action}</span>
                  {event.summary ? (
                    <span className="text-muted">— {event.summary}</span>
                  ) : null}
                </div>
                <span className="text-xs text-muted">
                  {new Date(event.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
