import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidSlug,
  recordAuditEvent,
} from "./lib/validators";

export const listVisibleDisciplines = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("disciplines")
      .withIndex("by_visible_order", (q) => q.eq("visible", true))
      .collect();
  },
});

export const listAdminDisciplines = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("disciplines").collect();
  },
});

export const upsertDiscipline = mutation({
  args: {
    id: v.optional(v.id("disciplines")),
    name: v.string(),
    slug: v.string(),
    summary: v.string(),
    description: v.string(),
    icon: v.string(),
    focusAreas: v.array(v.string()),
    visible: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const slug = assertValidSlug(args.slug);

    const payload = {
      name: assertNonEmptyText(args.name, "Discipline name", 2, 80),
      slug,
      summary: assertNonEmptyText(args.summary, "Discipline summary", 5, 240),
      description: assertNonEmptyText(args.description, "Discipline description", 10, 2000),
      icon: assertNonEmptyText(args.icon, "Icon identifier", 1, 60),
      focusAreas: args.focusAreas.map((f) => f.trim()).filter(Boolean),
      visible: args.visible,
      sortOrder: args.sortOrder,
    };

    if (args.id) {
      const existing = await ctx.db.get(args.id);
      if (!existing) throw new Error("Discipline not found.");
      if (slug !== existing.slug) {
        const collision = await ctx.db
          .query("disciplines")
          .withIndex("by_slug", (q) => q.eq("slug", slug))
          .unique();
        if (collision) throw new Error(`Discipline slug "${slug}" already exists.`);
      }
      await ctx.db.patch(args.id, payload);
      await recordAuditEvent(ctx, {
        actorId: actor.authSubject,
        actorEmail: actor.email,
        action: "discipline.updated",
        entityType: "disciplines",
        entityId: args.id,
        summary: slug,
      });
      return args.id;
    }

    const collision = await ctx.db
      .query("disciplines")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (collision) throw new Error(`Discipline slug "${slug}" already exists.`);

    const id = await ctx.db.insert("disciplines", payload);
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "discipline.created",
      entityType: "disciplines",
      entityId: id,
      summary: slug,
    });
    return id;
  },
});
