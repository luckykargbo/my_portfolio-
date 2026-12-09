"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBanner } from "@/features/admin/components/admin-form-fields";

type MessageStatus = "unread" | "read" | "archived";

export function InboxPanel() {
  const [filter, setFilter] = useState<"all" | MessageStatus>("all");

  const messagesPage = usePaginatedQuery(
    api.contactMessages.listContactMessages,
    filter === "all" ? {} : { statusFilter: filter },
    { initialNumItems: 25 }
  );

  const updateStatus = useMutation(api.contactMessages.updateContactMessageStatus);
  const deleteMessage = useMutation(api.contactMessages.deleteContactMessage);

  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Contact Inbox
        </h2>
        <p className="mt-1 text-sm text-muted">
          Enquiries submitted through the public contact form. Visible only to authenticated admins.
        </p>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "read", "archived"] as const).map((item) => (
          <Button
            key={item}
            size="sm"
            variant={filter === item ? "primary" : "secondary"}
            onClick={() => setFilter(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </Button>
        ))}
      </div>

      {messagesPage.results.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No messages found for this filter.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {messagesPage.results.map((msg) => (
            <Card key={msg._id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-ink">
                      {msg.subject}
                    </h3>
                    <Badge variant={msg.status === "unread" ? "accent" : "neutral"}>
                      {msg.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted">
                    From <span className="font-medium text-ink">{msg.name}</span> ({msg.email}) ·{" "}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {msg.status !== "read" ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await updateStatus({ id: msg._id, status: "read" });
                      }}
                    >
                      Mark Read
                    </Button>
                  ) : null}
                  {msg.status !== "archived" ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        await updateStatus({ id: msg._id, status: "archived" });
                      }}
                    >
                      Archive
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={async () => {
                      if (!window.confirm(`Delete message from ${msg.name}?`)) return;
                      await deleteMessage({ id: msg._id as Id<"contactMessages"> });
                      setBanner({ tone: "success", message: "Message deleted." });
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {msg.message}
              </p>
            </Card>
          ))}
        </div>
      )}

      {messagesPage.status === "CanLoadMore" ? (
        <Button variant="secondary" onClick={() => messagesPage.loadMore(25)}>
          Load More Messages
        </Button>
      ) : null}
    </div>
  );
}
