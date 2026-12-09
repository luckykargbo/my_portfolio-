import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { assertNonEmptyText, recordAuditEvent } from "./lib/validators";

export const listVisibleTechnologies = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("technologies")
      .withIndex("by_visible_order", (q) => q.eq("visible", true))
      .collect();
  },
});

export const listAdminTechnologies = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("technologies").collect();
  },
});

export const createTechnology = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    icon: v.optional(v.string()),
    visible: v.boolean(),
    sortOrder: v.number(),
    disciplineId: v.optional(v.id("disciplines")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const id = await ctx.db.insert("technologies", {
      name: assertNonEmptyText(args.name, "Technology name", 1, 60),
      category: assertNonEmptyText(args.category, "Category", 2, 60),
      icon: args.icon?.trim() || undefined,
      visible: args.visible,
      sortOrder: args.sortOrder,
      disciplineId: args.disciplineId,
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "technology.created",
      entityType: "technologies",
      entityId: id,
      summary: args.name.trim(),
    });

    return id;
  },
});

export const updateTechnology = mutation({
  args: {
    id: v.id("technologies"),
    name: v.string(),
    category: v.string(),
    icon: v.optional(v.string()),
    visible: v.boolean(),
    sortOrder: v.number(),
    disciplineId: v.optional(v.id("disciplines")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Technology not found.");

    await ctx.db.patch(args.id, {
      name: assertNonEmptyText(args.name, "Technology name", 1, 60),
      category: assertNonEmptyText(args.category, "Category", 2, 60),
      icon: args.icon?.trim() || undefined,
      visible: args.visible,
      sortOrder: args.sortOrder,
      disciplineId: args.disciplineId,
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "technology.updated",
      entityType: "technologies",
      entityId: args.id,
      summary: args.name.trim(),
    });
  },
});

export const deleteTechnology = mutation({
  args: { id: v.id("technologies") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Technology not found.");

    await ctx.db.delete(args.id);
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "technology.deleted",
      entityType: "technologies",
      entityId: args.id,
      summary: existing.name,
    });
  },
});
