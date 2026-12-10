import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { publicationStatusValidator } from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidSlug,
  recordAuditEvent,
} from "./lib/validators";

export const listPublishedAlbums = query({
  args: {},
  handler: async (ctx) => {
    const albums = await ctx.db
      .query("albums")
      .withIndex("by_status_order", (q) => q.eq("status", "published"))
      .collect();

    return Promise.all(
      albums
        .filter((album) => album.visible)
        .map(async (album) => {
          const items = await ctx.db
            .query("media")
            .withIndex("by_album_order", (q) => q.eq("albumId", album._id))
            .collect();

          const publicItems = items.filter(
            (item) => item.isPublic && item.status === "published" && item.storageId
          );

          const coverDoc = album.coverMediaId
            ? await ctx.db.get(album.coverMediaId)
            : null;
          const explicitCover =
            coverDoc &&
            coverDoc.isPublic &&
            coverDoc.status === "published" &&
            coverDoc.storageId
              ? coverDoc
              : null;
          const fallbackCover =
            explicitCover ??
            publicItems.find((item) => item.type === "image") ??
            publicItems[0] ??
            null;
          const coverUrl =
            fallbackCover && fallbackCover.storageId
              ? await ctx.storage.getUrl(fallbackCover.storageId)
              : null;

          return {
            _id: album._id,
            title: album.title,
            slug: album.slug,
            description: album.description,
            categoryLabel: album.categoryLabel,
            coverUrl,
            coverAlt: fallbackCover?.altText ?? null,
            itemCount: publicItems.length,
            sortOrder: album.sortOrder,
          };
        })
    );
  },
});

export const getPublishedAlbumBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const slug = assertValidSlug(args.slug);
    const album = await ctx.db
      .query("albums")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!album || !album.visible || album.status !== "published") {
      return null;
    }

    const mediaDocs = await ctx.db
      .query("media")
      .withIndex("by_album_order", (q) => q.eq("albumId", album._id))
      .collect();

    const items = (
      await Promise.all(
        mediaDocs
          .filter((item) => item.isPublic && item.status === "published")
          .map(async (item) => ({
            _id: item._id,
            title: item.title,
            type: item.type,
            altText: item.altText,
            caption: item.caption,
            sortOrder: item.sortOrder,
            url: item.storageId ? await ctx.storage.getUrl(item.storageId) : null,
          }))
      )
    ).filter((item) => item.url !== null);

    return {
      ...album,
      items,
    };
  },
});

export const listAdminAlbums = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("albums").collect();
  },
});

export const createAlbum = mutation({
  args: {
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    categoryLabel: v.string(),
    coverMediaId: v.optional(v.id("media")),
    visible: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const slug = assertValidSlug(args.slug);

    const collision = await ctx.db
      .query("albums")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (collision) {
      throw new Error(`Album slug "${slug}" already exists.`);
    }

    const now = Date.now();
    const id = await ctx.db.insert("albums", {
      title: assertNonEmptyText(args.title, "Album title", 2, 120),
      slug,
      description: assertNonEmptyText(args.description, "Album description", 4, 1000),
      categoryLabel: assertNonEmptyText(args.categoryLabel, "Album category", 2, 60),
      coverMediaId: args.coverMediaId,
      visible: args.visible,
      status: args.status,
      sortOrder: args.sortOrder,
      createdAt: now,
      updatedAt: now,
    });

    if (args.coverMediaId && args.status === "published") {
      const coverDoc = await ctx.db.get(args.coverMediaId);
      if (coverDoc && (coverDoc.status !== "published" || !coverDoc.isPublic)) {
        await ctx.db.patch(args.coverMediaId, {
          status: "published",
          isPublic: true,
          updatedAt: Date.now(),
        });
      }
    }

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "album.created",
      entityType: "albums",
      entityId: id,
      summary: slug,
    });

    return id;
  },
});

export const updateAlbum = mutation({
  args: {
    id: v.id("albums"),
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    categoryLabel: v.string(),
    coverMediaId: v.optional(v.id("media")),
    visible: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Album not found.");

    const slug = assertValidSlug(args.slug);
    if (slug !== existing.slug) {
      const collision = await ctx.db
        .query("albums")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (collision) {
        throw new Error(`Album slug "${slug}" already exists.`);
      }
    }

    await ctx.db.patch(args.id, {
      title: assertNonEmptyText(args.title, "Album title", 2, 120),
      slug,
      description: assertNonEmptyText(args.description, "Album description", 4, 1000),
      categoryLabel: assertNonEmptyText(args.categoryLabel, "Album category", 2, 60),
      coverMediaId: args.coverMediaId,
      visible: args.visible,
      status: args.status,
      sortOrder: args.sortOrder,
      updatedAt: Date.now(),
    });

    if (args.coverMediaId && args.status === "published") {
      const coverDoc = await ctx.db.get(args.coverMediaId);
      if (coverDoc && (coverDoc.status !== "published" || !coverDoc.isPublic)) {
        await ctx.db.patch(args.coverMediaId, {
          status: "published",
          isPublic: true,
          updatedAt: Date.now(),
        });
      }
    }

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "album.updated",
      entityType: "albums",
      entityId: args.id,
      summary: `${slug} (${args.status})`,
    });
  },
});

export const archiveAlbum = mutation({
  args: { id: v.id("albums") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Album not found.");

    await ctx.db.patch(args.id, {
      status: "archived",
      visible: false,
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "album.archived",
      entityType: "albums",
      entityId: args.id,
      summary: existing.slug,
    });
  },
});
