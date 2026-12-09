import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { assertNonEmptyText, recordAuditEvent } from "./lib/validators";

export const listVisibleTimeline = query({
  args: {},
  handler: async (ctx) => {
    const entries = await ctx.db
      .query("timelineEntries")
      .withIndex("by_visible_order", (q) => q.eq("visible", true))
      .collect();

    return Promise.all(
      entries.map(async (entry) => {
        const media = (
          await Promise.all(
            entry.mediaIds.map(async (mediaId) => {
              const doc = await ctx.db.get(mediaId);
              if (!doc || !doc.isPublic || doc.status !== "published" || !doc.storageId) {
                return null;
              }
              return {
                _id: doc._id,
                title: doc.title,
                altText: doc.altText,
                caption: doc.caption,
                url: await ctx.storage.getUrl(doc.storageId),
              };
            })
          )
        ).filter((m): m is NonNullable<typeof m> => m !== null);

        return {
          ...entry,
          media,
        };
      })
    );
  },
});

export const listAdminTimeline = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("timelineEntries").collect();
  },
});

export const upsertTimelineEntry = mutation({
  args: {
    id: v.optional(v.id("timelineEntries")),
    title: v.string(),
    description: v.string(),
    dateLabel: v.string(),
    mediaIds: v.array(v.id("media")),
    visible: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);

    const payload = {
      title: assertNonEmptyText(args.title, "Milestone title", 2, 140),
      description: assertNonEmptyText(args.description, "Milestone description", 5, 2000),
      dateLabel: assertNonEmptyText(args.dateLabel, "Date label", 2, 80),
      mediaIds: args.mediaIds,
      visible: args.visible,
      sortOrder: args.sortOrder,
    };

    if (args.id) {
      const existing = await ctx.db.get(args.id);
      if (!existing) throw new Error("Timeline entry not found.");
      await ctx.db.patch(args.id, payload);
      await recordAuditEvent(ctx, {
        actorId: actor.authSubject,
        actorEmail: actor.email,
        action: "timeline.updated",
        entityType: "timelineEntries",
        entityId: args.id,
        summary: payload.title,
      });
      return args.id;
    }

    const id = await ctx.db.insert("timelineEntries", payload);
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "timeline.created",
      entityType: "timelineEntries",
      entityId: id,
      summary: payload.title,
    });
    return id;
  },
});

export const deleteTimelineEntry = mutation({
  args: { id: v.id("timelineEntries") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Timeline entry not found.");

    await ctx.db.delete(args.id);
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "timeline.deleted",
      entityType: "timelineEntries",
      entityId: args.id,
      summary: existing.title,
    });
  },
});
