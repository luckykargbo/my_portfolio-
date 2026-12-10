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
import { removeImageBackground } from "@/features/admin/lib/remove-bg";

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
  const [removeBgOnUpload, setRemoveBgOnUpload] = useState(false);
  const [removingBgId, setRemovingBgId] = useState<Id<"media"> | null>(null);
  const [editingId, setEditingId] = useState<Id<"media"> | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editAlbumId, setEditAlbumId] = useState("");
  const [editStatus, setEditStatus] = useState<"draft" | "published" | "archived">("published");
  const [savingEdit, setSavingEdit] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const startEditing = (item: (typeof mediaPage.results)[number]) => {
    setEditingId(item._id);
    setEditTitle(item.title);
    setEditAltText(item.altText);
    setEditCaption(item.caption ?? "");
    setEditAlbumId(item.albumId ?? "");
    setEditStatus(item.status);
    setBanner(null);
  };

  const handleSaveEdit = async (item: (typeof mediaPage.results)[number]) => {
    setSavingEdit(true);
    setBanner(null);
    try {
      await updateMediaRecord({
        id: item._id,
        title: editTitle.trim(),
        altText: editAltText.trim() || `${editTitle.trim()} asset`,
        caption: editCaption.trim() || undefined,
        albumId: editAlbumId ? (editAlbumId as Id<"albums">) : undefined,
        isPublic: editStatus === "published",
        status: editStatus,
        sortOrder: item.sortOrder,
      });
      setEditingId(null);
      setBanner({
        tone: "success",
        message: `Updated "${editTitle.trim()}" (${editStatus}).`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to update media.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleUploadNew = async (event: ChangeEvent<HTMLInputElement>) => {
    const rawFile = event.target.files?.[0];
    if (!rawFile) return;

    setUploading(true);
    setBanner(null);
    try {
      let fileToUpload = rawFile;
      const isImage = rawFile.type.startsWith("image/");
      if (removeBgOnUpload && isImage) {
        setBanner({
          tone: "success",
          message: "Removing image background in your browser (first run loads AI model)...",
        });
        fileToUpload = await removeImageBackground(rawFile, rawFile.name);
      }

      const { storageId, mediaType, mimeType, sizeBytes } =
        await uploadFileToConvex(fileToUpload, () => generateUploadUrl({}));
      const title = rawFile.name.replace(/\.[^.]+$/, "");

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

      setBanner({
        tone: "success",
        message:
          removeBgOnUpload && isImage
            ? `Uploaded "${title}" with background removed (transparent PNG).`
            : `Uploaded "${title}" to Convex Storage.`,
      });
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

  const handleRemoveExistingBg = async (
    item: (typeof mediaPage.results)[number]
  ) => {
    if (!item.url || item.type !== "image") return;
    setRemovingBgId(item._id);
    setBanner({
      tone: "success",
      message: `Removing background from "${item.title}"...`,
    });
    try {
      const cutoutFile = await removeImageBackground(item.url, item.title);
      const { storageId, mimeType, sizeBytes } = await uploadFileToConvex(
        cutoutFile,
        () => generateUploadUrl({})
      );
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
      setBanner({
        tone: "success",
        message: `Removed background from "${item.title}" and saved transparent PNG!`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Background removal failed.",
      });
    } finally {
      setRemovingBgId(null);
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

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={removeBgOnUpload}
              onChange={(e) => setRemoveBgOnUpload(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Remove Background (AI)
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,application/pdf"
              onChange={handleUploadNew}
              disabled={uploading}
              className="sr-only"
            />
            {uploading ? "Processing..." : "Upload File"}
          </label>
        </div>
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

              {editingId === item._id ? (
                <div className="space-y-3 rounded-xl border border-line bg-surface/60 p-3">
                  <AdminField id={`edit-title-${item._id}`} label="Picture Name">
                    <AdminInput
                      id={`edit-title-${item._id}`}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="e.g. Portrait in Freetown"
                      required
                    />
                  </AdminField>
                  <AdminField id={`edit-alt-${item._id}`} label="Alt Text">
                    <AdminInput
                      id={`edit-alt-${item._id}`}
                      value={editAltText}
                      onChange={(e) => setEditAltText(e.target.value)}
                      placeholder="Short description of the photo"
                    />
                  </AdminField>
                  <AdminField id={`edit-caption-${item._id}`} label="Caption (Optional)">
                    <AdminInput
                      id={`edit-caption-${item._id}`}
                      value={editCaption}
                      onChange={(e) => setEditCaption(e.target.value)}
                      placeholder="Optional caption shown below photo"
                    />
                  </AdminField>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <AdminField id={`edit-album-${item._id}`} label="Gallery Album">
                      <AdminSelect
                        id={`edit-album-${item._id}`}
                        value={editAlbumId}
                        onChange={(e) => setEditAlbumId(e.target.value)}
                      >
                        <option value="">No album</option>
                        {albums?.map((a) => (
                          <option key={a._id} value={a._id}>
                            {a.title}
                          </option>
                        ))}
                      </AdminSelect>
                    </AdminField>
                    <AdminField id={`edit-status-${item._id}`} label="Visibility">
                      <AdminSelect
                        id={`edit-status-${item._id}`}
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(
                            e.target.value as "draft" | "published" | "archived"
                          )
                        }
                      >
                        <option value="published">Published (Live)</option>
                        <option value="draft">Draft (Hidden)</option>
                        <option value="archived">Archived (Hidden)</option>
                      </AdminSelect>
                    </AdminField>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      size="sm"
                      disabled={savingEdit}
                      onClick={() => handleSaveEdit(item)}
                    >
                      {savingEdit ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    <Badge variant={item.status === "published" && item.isPublic ? "accent" : "neutral"}>
                      {item.status === "published" && item.isPublic ? "live" : item.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted">Alt: {item.altText}</p>
                  {item.caption ? (
                    <p className="text-xs text-muted">Caption: {item.caption}</p>
                  ) : null}
                  {item.albumId ? (
                    <p className="text-xs text-muted">
                      Album:{" "}
                      {albums?.find((a) => a._id === item.albumId)?.title ?? "Assigned"}
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => startEditing(item)}
              >
                Edit Name
              </Button>

              {item.type === "image" && item.url ? (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={removingBgId === item._id}
                  onClick={() => handleRemoveExistingBg(item)}
                >
                  {removingBgId === item._id ? "Removing BG..." : "Remove BG"}
                </Button>
              ) : null}

              {item.status !== "published" || !item.isPublic ? (
                <Button
                  size="sm"
                  onClick={async () => {
                    setBanner(null);
                    try {
                      await updateMediaRecord({
                        id: item._id,
                        title: item.title,
                        altText: item.altText,
                        caption: item.caption,
                        albumId: item.albumId,
                        isPublic: true,
                        status: "published",
                        sortOrder: item.sortOrder,
                      });
                      setBanner({
                        tone: "success",
                        message: `Published "${item.title}" — it is now visible on your website.`,
                      });
                    } catch (err) {
                      setBanner({
                        tone: "error",
                        message: err instanceof Error ? err.message : "Publish failed.",
                      });
                    }
                  }}
                >
                  Publish Live
                </Button>
              ) : (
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
              )}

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
