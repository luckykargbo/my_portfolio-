import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  projectCategoryValidator,
  projectTypeValidator,
  publicationStatusValidator,
} from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertSafeUrl,
  assertValidSlug,
  recordAuditEvent,
} from "./lib/validators";

/**
 * Public read query returning only published projects ordered by sortOrder.
 */
export const listPublishedProjects = query({
  args: {
    featuredOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("projects")
      .withIndex("by_status_order", (q) => q.eq("status", "published"))
      .collect();

    const filtered = args.featuredOnly
      ? rows.filter((row) => row.featured)
      : rows;

    return Promise.all(
      filtered.map(async (project) => {
        const coverDoc = project.coverMediaId
          ? await ctx.db.get(project.coverMediaId)
          : null;
        const coverUrl =
          coverDoc &&
          coverDoc.isPublic &&
          coverDoc.status === "published" &&
          coverDoc.storageId
            ? await ctx.storage.getUrl(coverDoc.storageId)
            : null;

        return {
          _id: project._id,
          title: project.title,
          slug: project.slug,
          summary: project.summary,
          category: project.category,
          projectType: project.projectType,
          ownerContribution: project.ownerContribution,
          collaborationNote: project.collaborationNote,
          technologies: project.technologies,
          coverUrl,
          coverAlt: coverDoc?.altText ?? null,
          liveUrl: project.liveUrl,
          repoUrl: project.repoUrl,
          featured: project.featured,
          sortOrder: project.sortOrder,
        };
      })
    );
  },
});

export const getPublishedProjectBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const slug = assertValidSlug(args.slug);
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!project || project.status !== "published") {
      return null;
    }

    const coverDoc = project.coverMediaId
      ? await ctx.db.get(project.coverMediaId)
      : null;
    const coverUrl =
      coverDoc &&
      coverDoc.isPublic &&
      coverDoc.status === "published" &&
      coverDoc.storageId
        ? await ctx.storage.getUrl(coverDoc.storageId)
        : null;

    const screenshots = (
      await Promise.all(
        project.mediaIds.map(async (mediaId) => {
          const mediaDoc = await ctx.db.get(mediaId);
          if (
            !mediaDoc ||
            !mediaDoc.isPublic ||
            mediaDoc.status !== "published" ||
            !mediaDoc.storageId
          ) {
            return null;
          }
          return {
            _id: mediaDoc._id,
            title: mediaDoc.title,
            altText: mediaDoc.altText,
            caption: mediaDoc.caption,
            url: await ctx.storage.getUrl(mediaDoc.storageId),
          };
        })
      )
    ).filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      ...project,
      coverUrl,
      coverAlt: coverDoc?.altText ?? null,
      screenshots,
    };
  },
});

export const listAdminProjects = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("projects")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const createProject = mutation({
  args: {
    title: v.string(),
    slug: v.string(),
    summary: v.string(),
    description: v.string(),
    category: projectCategoryValidator,
    projectType: projectTypeValidator,
    ownerContribution: v.string(),
    collaborationNote: v.optional(v.string()),
    technologies: v.array(v.string()),
    coverMediaId: v.optional(v.id("media")),
    mediaIds: v.array(v.id("media")),
    videoMediaId: v.optional(v.id("media")),
    liveUrl: v.optional(v.string()),
    repoUrl: v.optional(v.string()),
    featured: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const slug = assertValidSlug(args.slug);

    const existingSlug = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existingSlug) {
      throw new Error(`A project with slug "${slug}" already exists.`);
    }

    const id = await ctx.db.insert("projects", {
      title: assertNonEmptyText(args.title, "Project title", 2, 140),
      slug,
      summary: assertNonEmptyText(args.summary, "Project summary", 10, 400),
      description: assertNonEmptyText(args.description, "Project description", 10, 12000),
      category: args.category,
      projectType: args.projectType,
      ownerContribution: assertNonEmptyText(
        args.ownerContribution,
        "Owner contribution",
        4,
        1000
      ),
      collaborationNote: args.collaborationNote?.trim() || undefined,
      technologies: args.technologies.map((t) => t.trim()).filter(Boolean),
      coverMediaId: args.coverMediaId,
      mediaIds: args.mediaIds,
      videoMediaId: args.videoMediaId,
      liveUrl: assertSafeUrl(args.liveUrl, false),
      repoUrl: assertSafeUrl(args.repoUrl, false),
      featured: args.featured,
      status: args.status,
      sortOrder: args.sortOrder,
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "project.created",
      entityType: "projects",
      entityId: id,
      summary: slug,
    });

    return id;
  },
});

export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    title: v.string(),
    slug: v.string(),
    summary: v.string(),
    description: v.string(),
    category: projectCategoryValidator,
    projectType: projectTypeValidator,
    ownerContribution: v.string(),
    collaborationNote: v.optional(v.string()),
    technologies: v.array(v.string()),
    coverMediaId: v.optional(v.id("media")),
    mediaIds: v.array(v.id("media")),
    videoMediaId: v.optional(v.id("media")),
    liveUrl: v.optional(v.string()),
    repoUrl: v.optional(v.string()),
    featured: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Project not found.");
    }

    const slug = assertValidSlug(args.slug);
    if (slug !== existing.slug) {
      const collision = await ctx.db
        .query("projects")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (collision) {
        throw new Error(`A project with slug "${slug}" already exists.`);
      }
    }

    await ctx.db.patch(args.id, {
      title: assertNonEmptyText(args.title, "Project title", 2, 140),
      slug,
      summary: assertNonEmptyText(args.summary, "Project summary", 10, 400),
      description: assertNonEmptyText(args.description, "Project description", 10, 12000),
      category: args.category,
      projectType: args.projectType,
      ownerContribution: assertNonEmptyText(
        args.ownerContribution,
        "Owner contribution",
        4,
        1000
      ),
      collaborationNote: args.collaborationNote?.trim() || undefined,
      technologies: args.technologies.map((t) => t.trim()).filter(Boolean),
      coverMediaId: args.coverMediaId,
      mediaIds: args.mediaIds,
      videoMediaId: args.videoMediaId,
      liveUrl: assertSafeUrl(args.liveUrl, false),
      repoUrl: assertSafeUrl(args.repoUrl, false),
      featured: args.featured,
      status: args.status,
      sortOrder: args.sortOrder,
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "project.updated",
      entityType: "projects",
      entityId: args.id,
      summary: `${slug} (${args.status})`,
    });

    return args.id;
  },
});

export const archiveProject = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Project not found.");
    }

    await ctx.db.patch(args.id, {
      status: "archived",
      featured: false,
      updatedAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "project.archived",
      entityType: "projects",
      entityId: args.id,
      summary: existing.slug,
    });
  },
});
