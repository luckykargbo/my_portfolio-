import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { publicationStatusValidator } from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidSlug,
  recordAuditEvent,
} from "./lib/validators";

export const listPublishedResources = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("resources")
      .withIndex("by_status_published", (q) => q.eq("status", "published"))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const getPublishedResourceBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const slug = assertValidSlug(args.slug);
    const resource = await ctx.db
      .query("resources")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!resource || resource.status !== "published") {
      return null;
    }

    const coverDoc = resource.coverMediaId
      ? await ctx.db.get(resource.coverMediaId)
      : null;
    const coverUrl =
      coverDoc &&
      coverDoc.isPublic &&
      coverDoc.status === "published" &&
      coverDoc.storageId
        ? await ctx.storage.getUrl(coverDoc.storageId)
        : null;

    return {
      ...resource,
      coverUrl,
      coverAlt: coverDoc?.altText ?? null,
    };
  },
});

export const listAdminResources = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("resources")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const upsertResource = mutation({
  args: {
    id: v.optional(v.id("resources")),
    title: v.string(),
    slug: v.string(),
    summary: v.string(),
    content: v.string(),
    category: v.string(),
    tags: v.array(v.string()),
    coverMediaId: v.optional(v.id("media")),
    status: publicationStatusValidator,
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const slug = assertValidSlug(args.slug);
    const now = Date.now();

    if (args.id) {
      const existing = await ctx.db.get(args.id);
      if (!existing) throw new Error("Resource not found.");

      if (slug !== existing.slug) {
        const collision = await ctx.db
          .query("resources")
          .withIndex("by_slug", (q) => q.eq("slug", slug))
          .unique();
        if (collision) throw new Error(`Resource slug "${slug}" already exists.`);
      }

      const publishedAt =
        args.status === "published" ? existing.publishedAt ?? now : existing.publishedAt;

      await ctx.db.patch(args.id, {
        title: assertNonEmptyText(args.title, "Resource title", 3, 160),
        slug,
        summary: assertNonEmptyText(args.summary, "Resource summary", 10, 400),
        content: assertNonEmptyText(args.content, "Resource content", 10, 30000),
        category: assertNonEmptyText(args.category, "Category", 2, 60),
        tags: args.tags.map((t) => t.trim()).filter(Boolean),
        coverMediaId: args.coverMediaId,
        status: args.status,
        publishedAt,
        updatedAt: now,
      });

      await recordAuditEvent(ctx, {
        actorId: actor.authSubject,
        actorEmail: actor.email,
        action: "resource.updated",
        entityType: "resources",
        entityId: args.id,
        summary: `${slug} (${args.status})`,
      });

      return args.id;
    }

    const collision = await ctx.db
      .query("resources")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (collision) throw new Error(`Resource slug "${slug}" already exists.`);

    const id = await ctx.db.insert("resources", {
      title: assertNonEmptyText(args.title, "Resource title", 3, 160),
      slug,
      summary: assertNonEmptyText(args.summary, "Resource summary", 10, 400),
      content: assertNonEmptyText(args.content, "Resource content", 10, 30000),
      category: assertNonEmptyText(args.category, "Category", 2, 60),
      tags: args.tags.map((t) => t.trim()).filter(Boolean),
      coverMediaId: args.coverMediaId,
      status: args.status,
      publishedAt: args.status === "published" ? now : undefined,
      updatedAt: now,
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "resource.created",
      entityType: "resources",
      entityId: id,
      summary: slug,
    });

    return id;
  },
});

export const archiveResource = mutation({
  args: { id: v.id("resources") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Resource not found.");

    await ctx.db.patch(args.id, {
      status: "archived",
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "resource.archived",
      entityType: "resources",
      entityId: args.id,
      summary: existing.slug,
    });
  },
});
