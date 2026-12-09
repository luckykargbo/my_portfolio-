"use client";

import { useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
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

type PubStatus = "draft" | "published" | "archived";

export function ResourcesPanel() {
  const resourcesPage = usePaginatedQuery(
    api.resources.listAdminResources,
    {},
    { initialNumItems: 40 }
  );
  const upsertResource = useMutation(api.resources.upsertResource);
  const archiveResource = useMutation(api.resources.archiveResource);

  const [editingId, setEditingId] = useState<Id<"resources"> | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Engineering");
  const [tagsText, setTagsText] = useState("");
  const [pubStatus, setPubStatus] = useState<PubStatus>("draft");
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setContent("");
    setCategory("Engineering");
    setTagsText("");
    setPubStatus("draft");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);
    try {
      await upsertResource({
        id: editingId ?? undefined,
        title,
        slug,
        summary,
        content,
        category,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        status: pubStatus,
      });
      setBanner({
        tone: "success",
        message: editingId ? `Updated "${title}".` : `Created "${title}".`,
      });
      resetForm();
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to save resource.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Learning Hub Resources
          </h2>
          <p className="mt-1 text-sm text-muted">
            Publish programming tutorials, walkthroughs, and engineering documentation.
          </p>
        </div>
        {editingId ? (
          <Button size="sm" variant="secondary" onClick={resetForm}>
            Cancel Editing
          </Button>
        ) : null}
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="res-title" label="Resource Title">
              <AdminInput
                id="res-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </AdminField>
            <AdminField id="res-slug" label="URL Slug">
              <AdminInput
                id="res-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="res-cat" label="Category">
              <AdminInput
                id="res-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </AdminField>
            <AdminField id="res-tags" label="Tags (comma-separated)">
              <AdminInput
                id="res-tags"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </AdminField>
            <AdminField id="res-status" label="Status">
              <AdminSelect
                id="res-status"
                value={pubStatus}
                onChange={(e) => setPubStatus(e.target.value as PubStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminField>
          </div>

          <AdminField id="res-summary" label="Summary">
            <AdminTextarea
              id="res-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </AdminField>

          <AdminField id="res-content" label="Content">
            <AdminTextarea
              id="res-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </AdminField>

          <Button type="submit">
            {editingId ? "Update Resource" : "Create Resource"}
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          Published &amp; Draft Resources
        </h3>
        <div className="divide-y divide-line">
          {resourcesPage.results.map((res) => (
            <div
              key={res._id}
              className="flex flex-wrap items-center justify-between gap-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">{res.title}</span>
                  <Badge variant={res.status === "published" ? "accent" : "neutral"}>
                    {res.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted">
                  /{res.slug} · {res.category}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(res._id);
                    setTitle(res.title);
                    setSlug(res.slug);
                    setSummary(res.summary);
                    setContent(res.content);
                    setCategory(res.category);
                    setTagsText(res.tags.join(", "));
                    setPubStatus(res.status);
                  }}
                >
                  Edit
                </Button>
                {res.status !== "archived" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await archiveResource({ id: res._id });
                    }}
                  >
                    Archive
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
