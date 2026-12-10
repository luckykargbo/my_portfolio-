"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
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
  AdminTextarea,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";
import { uploadFileToConvex } from "@/features/admin/lib/upload";
import { removeImageBackground } from "@/features/admin/lib/remove-bg";

type PubStatus = "draft" | "published" | "archived";

export function AlbumsPanel() {
  const albums = useQuery(api.albums.listAdminAlbums);
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 100 }
  );

  const createAlbum = useMutation(api.albums.createAlbum);
  const updateAlbum = useMutation(api.albums.updateAlbum);
  const archiveAlbum = useMutation(api.albums.archiveAlbum);
  const generateUploadUrl = useMutation(api.media.generateUploadUrl);
  const createMediaRecord = useMutation(api.media.createMediaRecord);
  const updateMediaRecord = useMutation(api.media.updateMediaRecord);

  const [editingId, setEditingId] = useState<Id<"albums"> | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("Professional Portraits");
  const [coverMediaId, setCoverMediaId] = useState("");
  const [visible, setVisible] = useState(true);
  const [pubStatus, setPubStatus] = useState<PubStatus>("draft");
  const [sortOrder, setSortOrder] = useState("1");

  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [removeBgOnUpload, setRemoveBgOnUpload] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const images = mediaPage.results.filter((m) => m.type === "image");
  const albumMedia = mediaPage.results
    .filter((m) => selectedAlbumId && m.albumId === selectedAlbumId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setDescription("");
    setCategoryLabel("Professional Portraits");
    setCoverMediaId("");
    setVisible(true);
    setPubStatus("draft");
    setSortOrder("1");
  };

  const handleSaveAlbum = async (event: FormEvent) => {
    event.preventDefault();
    setStatusBanner(null);
    try {
      if (editingId) {
        await updateAlbum({
          id: editingId,
          title,
          slug,
          description,
          categoryLabel,
          coverMediaId: coverMediaId
            ? (coverMediaId as Id<"media">)
            : undefined,
          visible,
          status: pubStatus,
          sortOrder: Number(sortOrder) || 1,
        });
        setStatusBanner({ tone: "success", message: `Updated album "${title}".` });
      } else {
        const id = await createAlbum({
          title,
          slug,
          description,
          categoryLabel,
          coverMediaId: coverMediaId
            ? (coverMediaId as Id<"media">)
            : undefined,
          visible,
          status: pubStatus,
          sortOrder: Number(sortOrder) || 1,
        });
        setSelectedAlbumId(id);
        setStatusBanner({ tone: "success", message: `Created album "${title}".` });
      }
      resetForm();
    } catch (err) {
      setStatusBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to save album.",
      });
    }
  };

  const handleBatchUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !selectedAlbumId) return;

    setUploading(true);
    setStatusBanner(null);
    let uploadedCount = 0;

    try {
      for (const [idx, rawFile] of Array.from(files).entries()) {
        let fileToUpload = rawFile;
        if (removeBgOnUpload && rawFile.type.startsWith("image/")) {
          setStatusBanner({
            tone: "success",
            message: `Removing background from "${rawFile.name}"...`,
          });
          fileToUpload = await removeImageBackground(rawFile, rawFile.name);
        }

        const { storageId, mediaType, mimeType, sizeBytes } =
          await uploadFileToConvex(fileToUpload, () => generateUploadUrl({}));

        if (mediaType === "document") {
          throw new Error(`Documents cannot be added to photo albums (${rawFile.name}).`);
        }

        const baseTitle = rawFile.name.replace(/\.[^.]+$/, "");
        await createMediaRecord({
          title: baseTitle,
          type: mediaType,
          storageId,
          mimeType,
          sizeBytes,
          altText: `${baseTitle} photograph`,
          albumId: selectedAlbumId as Id<"albums">,
          isPublic: true,
          status: "published",
          sortOrder: albumMedia.length + idx + 1,
        });
        uploadedCount += 1;
      }
      setStatusBanner({
        tone: "success",
        message: `Uploaded ${uploadedCount} file(s) into album.`,
      });
    } catch (err) {
      setStatusBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Album upload failed.",
      });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Photography &amp; Albums
          </h2>
          <p className="mt-1 text-sm text-muted">
            Create unlimited albums, upload photos and promotional videos, edit captions, and publish when ready.
          </p>
        </div>
        {editingId ? (
          <Button variant="secondary" size="sm" onClick={resetForm}>
            Cancel Editing
          </Button>
        ) : null}
      </div>

      {statusBanner ? (
        <StatusBanner tone={statusBanner.tone} message={statusBanner.message} />
      ) : null}

      <Card>
        <form onSubmit={handleSaveAlbum} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="album-title" label="Album Title">
              <AdminInput
                id="album-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Professional Life"
                required
              />
            </AdminField>
            <AdminField id="album-slug" label="URL Slug">
              <AdminInput
                id="album-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="professional-life"
                required
              />
            </AdminField>
            <AdminField id="album-cat" label="Category">
              <AdminInput
                id="album-cat"
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                required
              />
            </AdminField>
          </div>

          <AdminField id="album-desc" label="Album Description">
            <AdminTextarea
              id="album-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="album-cover" label="Album Cover Image">
              <AdminSelect
                id="album-cover"
                value={coverMediaId}
                onChange={(e) => setCoverMediaId(e.target.value)}
              >
                <option value="">No cover selected</option>
                {images.map((img) => (
                  <option key={img._id} value={img._id}>
                    {img.title}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField id="album-status" label="Status">
              <AdminSelect
                id="album-status"
                value={pubStatus}
                onChange={(e) => setPubStatus(e.target.value as PubStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminField>
            <AdminField id="album-order" label="Sort Order">
              <AdminInput
                id="album-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </AdminField>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Visible on public Gallery when published
          </label>

          <Button type="submit">
            {editingId ? "Save Album Changes" : "Create Album"}
          </Button>
        </form>
      </Card>

      {/* Album Selector & Multi-Upload */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full max-w-sm">
            <AdminField id="active-album-select" label="Manage Photos in Album">
              <AdminSelect
                id="active-album-select"
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
              >
                <option value="">Select an album...</option>
                {(albums ?? []).map((album) => (
                  <option key={album._id} value={album._id}>
                    {album.title} ({album.status})
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          {selectedAlbumId ? (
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
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                  onChange={handleBatchUpload}
                  disabled={uploading}
                  className="sr-only"
                />
                {uploading ? "Processing..." : "Upload Photos / Videos"}
              </label>
            </div>
          ) : null}
        </div>

        {selectedAlbumId ? (
          albumMedia.length === 0 ? (
            <p className="text-sm text-muted">
              No media items assigned to this album yet. Upload files above.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {albumMedia.map((item) => (
                <div
                  key={item._id}
                  className="space-y-2 rounded-xl border border-line bg-surface p-3"
                >
                  {item.url && item.type === "image" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.url}
                      alt={item.altText}
                      className="aspect-[4/3] w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-muted">
                    Order {item.sortOrder} · {item.status}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await updateMediaRecord({
                          id: item._id,
                          title: item.title,
                          altText: item.altText,
                          caption: item.caption,
                          albumId: item.albumId,
                          isPublic: item.isPublic,
                          status: item.status,
                          sortOrder: Math.max(1, item.sortOrder - 1),
                        });
                      }}
                    >
                      Move Up
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await updateMediaRecord({
                          id: item._id,
                          title: item.title,
                          altText: item.altText,
                          caption: item.caption,
                          albumId: item.albumId,
                          isPublic: item.isPublic,
                          status: item.status,
                          sortOrder: item.sortOrder + 1,
                        });
                      }}
                    >
                      Move Down
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}
      </Card>

      {/* Albums Directory */}
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          All Albums
        </h3>
        <div className="divide-y divide-line">
          {(albums ?? []).map((album) => (
            <div
              key={album._id}
              className="flex flex-wrap items-center justify-between gap-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-semibold text-ink">
                    {album.title}
                  </span>
                  <Badge variant={album.status === "published" ? "accent" : "neutral"}>
                    {album.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted">
                  /{album.slug} · {album.categoryLabel} · Order {album.sortOrder}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(album._id);
                    setTitle(album.title);
                    setSlug(album.slug);
                    setDescription(album.description);
                    setCategoryLabel(album.categoryLabel);
                    setCoverMediaId(album.coverMediaId ?? "");
                    setVisible(album.visible);
                    setPubStatus(album.status);
                    setSortOrder(String(album.sortOrder));
                  }}
                >
                  Edit
                </Button>
                {album.status !== "archived" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await archiveAlbum({ id: album._id });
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
