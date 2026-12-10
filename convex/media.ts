import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { mediaTypeValidator, publicationStatusValidator } from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidMediaMetadata,
  recordAuditEvent,
} from "./lib/validators";

/**
 * Issues a short-lived Convex Storage upload URL strictly for authenticated admins.
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const createMediaRecord = mutation({
  args: {
    title: v.string(),
    type: mediaTypeValidator,
    storageId: v.id("_storage"),
    mimeType: v.string(),
    sizeBytes: v.number(),
    altText: v.string(),
    caption: v.optional(v.string()),
    albumId: v.optional(v.id("albums")),
    isPublic: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    assertValidMediaMetadata(args.type, args.mimeType, args.sizeBytes);

    const now = Date.now();
    const id = await ctx.db.insert("media", {
      title: assertNonEmptyText(args.title, "Media title", 2, 140),
      type: args.type,
      storageId: args.storageId,
      mimeType: args.mimeType.trim().toLowerCase(),
      sizeBytes: args.sizeBytes,
      altText: assertNonEmptyText(args.altText, "Alternative text", 2, 300),
      caption: args.caption?.trim() || undefined,
      albumId: args.albumId,
      isPublic: args.isPublic,
      status: args.status,
      sortOrder: args.sortOrder,
      uploadedBy: actor.authSubject,
      createdAt: now,
      updatedAt: now,
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "media.created",
      entityType: "media",
      entityId: id,
      summary: `${args.type}: ${args.title.trim()}`,
    });

    return id;
  },
});

export const listAdminMedia = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const page = await ctx.db
      .query("media")
      .order("desc")
      .paginate(args.paginationOpts);

    const enrichedPage = await Promise.all(
      page.page.map(async (item) => ({
        ...item,
        url: item.storageId ? await ctx.storage.getUrl(item.storageId) : null,
      }))
    );

    return {
      ...page,
      page: enrichedPage,
    };
  },
});

export const updateMediaRecord = mutation({
  args: {
    id: v.id("media"),
    title: v.string(),
    altText: v.string(),
    caption: v.optional(v.string()),
    albumId: v.optional(v.id("albums")),
    isPublic: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
    replacementStorageId: v.optional(v.id("_storage")),
    replacementMimeType: v.optional(v.string()),
    replacementSizeBytes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Media record not found.");

    let storageId = existing.storageId;
    let mimeType = existing.mimeType;
    let sizeBytes = existing.sizeBytes;

    if (args.replacementStorageId) {
      if (!args.replacementMimeType || !args.replacementSizeBytes) {
        throw new Error("Replacement file metadata is required.");
      }
      assertValidMediaMetadata(
        existing.type,
        args.replacementMimeType,
        args.replacementSizeBytes
      );
      if (existing.storageId) {
        await ctx.storage.delete(existing.storageId);
      }
      storageId = args.replacementStorageId;
      mimeType = args.replacementMimeType.trim().toLowerCase();
      sizeBytes = args.replacementSizeBytes;
    }

    await ctx.db.patch(args.id, {
      title: assertNonEmptyText(args.title, "Media title", 2, 140),
      altText: assertNonEmptyText(args.altText, "Alternative text", 2, 300),
      caption: args.caption?.trim() || undefined,
      albumId: args.albumId,
      isPublic: args.isPublic,
      status: args.status,
      sortOrder: args.sortOrder,
      storageId,
      mimeType,
      sizeBytes,
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: args.replacementStorageId ? "media.replaced" : "media.updated",
      entityType: "media",
      entityId: args.id,
      summary: args.title.trim(),
    });
  },
});

/**
 * Checks whether a media asset is referenced across profile, homePage, projects,
 * albums, timelineEntries, or resources before allowing permanent deletion.
 * Defaults to archiving unless permanent=true and no active references exist.
 */
export const deleteOrArchiveMedia = mutation({
  args: {
    id: v.id("media"),
    permanent: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Media record not found.");

    if (!args.permanent) {
      await ctx.db.patch(args.id, {
        status: "archived",
        isPublic: false,
        updatedAt: Date.now(),
      });
      await recordAuditEvent(ctx, {
        actorId: actor.authSubject,
        actorEmail: actor.email,
        action: "media.archived",
        entityType: "media",
        entityId: args.id,
        summary: existing.title,
      });
      return { archived: true, deleted: false };
    }

    const [profile, homePage, projects, albums, timeline, resources] =
      await Promise.all([
        ctx.db.query("profile").first(),
        ctx.db.query("homePage").first(),
        ctx.db.query("projects").collect(),
        ctx.db.query("albums").collect(),
        ctx.db.query("timelineEntries").collect(),
        ctx.db.query("resources").collect(),
      ]);

    const referencedBy: string[] = [];
    if (profile?.portraitMediaId === args.id || profile?.resumeMediaId === args.id) {
      referencedBy.push("profile");
    }
    if (homePage?.heroMediaId === args.id) {
      referencedBy.push("homePage");
    }
    if (
      projects.some(
        (p) =>
          p.coverMediaId === args.id ||
          p.videoMediaId === args.id ||
          p.mediaIds.includes(args.id)
      )
    ) {
      referencedBy.push("projects");
    }
    if (albums.some((a) => a.coverMediaId === args.id)) {
      referencedBy.push("albums");
    }
    if (timeline.some((t) => t.mediaIds.includes(args.id))) {
      referencedBy.push("timelineEntries");
    }
    if (resources.some((r) => r.coverMediaId === args.id)) {
      referencedBy.push("resources");
    }

    if (referencedBy.length > 0) {
      throw new Error(
        `Cannot delete media while referenced by: ${referencedBy.join(", ")}. Reassign or archive first.`
      );
    }

    if (existing.storageId) {
      await ctx.storage.delete(existing.storageId);
    }
    await ctx.db.delete(args.id);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "media.deleted",
      entityType: "media",
      entityId: args.id,
      summary: existing.title,
    });

    return { archived: false, deleted: true };
  },
});

export const restoreMediaInternal = internalMutation({
  args: { id: v.id("media") },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Media record not found.");
    await ctx.db.patch(args.id, {
      status: "published",
      isPublic: true,
      updatedAt: Date.now(),
    });
    return { restored: true, title: existing.title };
  },
});
