"use client";

import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function AuditPanel() {
  const auditPage = usePaginatedQuery(
    api.auditEvents.listAuditEvents,
    {},
    { initialNumItems: 30 }
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Administrative Audit Trail
        </h2>
        <p className="mt-1 text-sm text-muted">
          Security log of publishing, deletions, media replacements, settings updates, and permission changes.
        </p>
      </div>

      <Card className="space-y-4">
        {auditPage.results.length === 0 ? (
          <p className="text-sm text-muted">No audit events recorded yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {auditPage.results.map((evt) => (
              <div
                key={evt._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{evt.entityType}</Badge>
                    <span className="font-semibold text-ink">{evt.action}</span>
                    {evt.summary ? (
                      <span className="text-muted">— {evt.summary}</span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    Actor: {evt.actorEmail ?? evt.actorId}
                  </p>
                </div>
                <span className="text-xs text-muted">
                  {new Date(evt.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {auditPage.status === "CanLoadMore" ? (
        <Button variant="secondary" onClick={() => auditPage.loadMore(30)}>
          Load Older Events
        </Button>
      ) : null}
    </div>
  );
}
