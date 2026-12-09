"use client";

import { useState, type ChangeEvent } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";
import { uploadFileToConvex } from "@/features/admin/lib/upload";

export function MediaPanel() {
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 40 }
  );
  const albums = useQuery(api.albums.listAdminAlbums);

  const generateUploadUrl = useMutation(api.media.generateUploadUrl);
  const createMediaRecord = useMutation(api.media.createMediaRecord);
  const updateMediaRecord = useMutation(api.media.updateMediaRecord);
  const deleteOrArchiveMedia = useMutation(api.media.deleteOrArchiveMedia);

  const [filterType, setFilterType] = useState<"all" | "image" | "video" | "document">("all");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleUploadNew = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setBanner(null);
    try {
      const { storageId, mediaType, mimeType, sizeBytes } =
        await uploadFileToConvex(file, () => generateUploadUrl({}));
      const title = file.name.replace(/\.[^.]+$/, "");

      await createMediaRecord({
        title,
        type: mediaType,
        storageId,
        mimeType,
        sizeBytes,
        altText: `${title} asset`,
        isPublic: true,
        status: "published",
        sortOrder: mediaPage.results.length + 1,
      });

      setBanner({ tone: "success", message: `Uploaded "${title}" to Convex Storage.` });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleReplaceFile = async (
    item: (typeof mediaPage.results)[number],
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBanner(null);
    try {
      const { storageId, mediaType, mimeType, sizeBytes } =
        await uploadFileToConvex(file, () => generateUploadUrl({}));
      if (mediaType !== item.type) {
        throw new Error(`Replacement file must match media type "${item.type}".`);
      }

      await updateMediaRecord({
        id: item._id,
        title: item.title,
        altText: item.altText,
        caption: item.caption,
        albumId: item.albumId,
        isPublic: item.isPublic,
        status: item.status,
        sortOrder: item.sortOrder,
        replacementStorageId: storageId,
        replacementMimeType: mimeType,
        replacementSizeBytes: sizeBytes,
      });
      setBanner({ tone: "success", message: `Replaced file for "${item.title}".` });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Replacement failed.",
      });
    } finally {
      event.target.value = "";
    }
  };

  const filtered = mediaPage.results.filter((item) => {
    if (filterType !== "all" && item.type !== filterType) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Media Library
          </h2>
          <p className="mt-1 text-sm text-muted">
            Upload images (max 10 MB), videos (max 50 MB), and PDFs, replace files in place, and safely delete unreferenced assets.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,application/pdf"
            onChange={handleUploadNew}
            disabled={uploading}
            className="sr-only"
          />
          {uploading ? "Uploading..." : "Upload File"}
        </label>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField id="media-search" label="Search Media">
          <AdminInput
            id="media-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title or alt text..."
          />
        </AdminField>
        <AdminField id="media-type-filter" label="Filter Type">
          <AdminSelect
            id="media-type-filter"
            value={filterType}
            onChange={(e) =>
              setFilterType(e.target.value as "all" | "image" | "video" | "document")
            }
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="document">Documents (PDF)</option>
          </AdminSelect>
        </AdminField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item._id} className="flex flex-col justify-between gap-4 p-4">
            <div className="space-y-3">
              {item.url && item.type === "image" ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.url}
                  alt={item.altText}
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              ) : item.url && item.type === "video" ? (
                <video
                  src={item.url}
                  controls
                  className="aspect-[4/3] w-full rounded-xl bg-surface"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-surface text-xs font-medium text-muted">
                  {item.type.toUpperCase()} · {(item.sizeBytes / 1024).toFixed(0)} KB
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-display text-sm font-semibold text-ink">
                    {item.title}
                  </p>
                  <Badge variant={item.status === "published" ? "accent" : "neutral"}>
                    {item.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted">Alt: {item.altText}</p>
                {item.albumId ? (
                  <p className="text-xs text-muted">
                    Album:{" "}
                    {albums?.find((a) => a._id === item.albumId)?.title ?? "Assigned"}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface">
                <input
                  type="file"
                  accept={item.mimeType}
                  onChange={(e) => handleReplaceFile(item, e)}
                  className="sr-only"
                />
                Replace
              </label>

              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  setBanner(null);
                  try {
                    await deleteOrArchiveMedia({
                      id: item._id as Id<"media">,
                      permanent: false,
                    });
                    setBanner({ tone: "success", message: `Archived "${item.title}".` });
                  } catch (err) {
                    setBanner({
                      tone: "error",
                      message: err instanceof Error ? err.message : "Archive failed.",
                    });
                  }
                }}
              >
                Archive
              </Button>

              <Button
                size="sm"
                variant="ghost"
                className="text-red-600"
                onClick={async () => {
                  if (
                    !window.confirm(
                      `Permanently delete "${item.title}"? This checks all portfolio references first.`
                    )
                  ) {
                    return;
                  }
                  setBanner(null);
                  try {
                    await deleteOrArchiveMedia({
                      id: item._id as Id<"media">,
                      permanent: true,
                    });
                    setBanner({ tone: "success", message: `Deleted "${item.title}".` });
                  } catch (err) {
                    setBanner({
                      tone: "error",
                      message:
                        err instanceof Error
                          ? err.message
                          : "Cannot delete referenced media.",
                    });
                  }
                }}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {mediaPage.status === "CanLoadMore" ? (
        <Button
          variant="secondary"
          onClick={() => mediaPage.loadMore(40)}
        >
          Load More Media
        </Button>
      ) : null}
    </div>
  );
}
