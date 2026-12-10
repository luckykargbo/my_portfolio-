import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidEmail,
  recordAuditEvent,
} from "./lib/validators";

/**
 * Public read query returning safe profile fields and resolved media URLs.
 */
export const getPublicProfile = query({
  args: {},
  handler: async (ctx) => {
    const record = await ctx.db.query("profile").first();
    if (!record) return null;

    const portraitDoc = record.portraitMediaId
      ? await ctx.db.get(record.portraitMediaId)
      : null;
    const portraitUrl =
      portraitDoc &&
      portraitDoc.isPublic &&
      portraitDoc.status === "published" &&
      portraitDoc.storageId
        ? await ctx.storage.getUrl(portraitDoc.storageId)
        : null;

    const resumeDoc = record.resumeMediaId
      ? await ctx.db.get(record.resumeMediaId)
      : null;
    const resumeUrl =
      resumeDoc &&
      resumeDoc.isPublic &&
      resumeDoc.status === "published" &&
      resumeDoc.storageId
        ? await ctx.storage.getUrl(resumeDoc.storageId)
        : null;

    return {
      name: record.name,
      headline: record.headline,
      biography: record.biography,
      location: record.location,
      publicEmail: record.publicEmail,
      whatsapp: record.whatsapp,
      portraitUrl,
      portraitAlt: portraitDoc?.altText ?? null,
      resumeUrl,
      updatedAt: record.updatedAt,
    };
  },
});

export const getAdminProfile = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("profile").first();
  },
});

export const upsertProfile = mutation({
  args: {
    name: v.string(),
    headline: v.string(),
    biography: v.string(),
    location: v.optional(v.string()),
    publicEmail: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    portraitMediaId: v.optional(v.id("media")),
    resumeMediaId: v.optional(v.id("media")),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);

    const payload = {
      name: assertNonEmptyText(args.name, "Display name", 2, 120),
      headline: assertNonEmptyText(args.headline, "Headline", 4, 240),
      biography: assertNonEmptyText(args.biography, "Biography", 10, 8000),
      location: args.location?.trim() || undefined,
      publicEmail: args.publicEmail?.trim()
        ? assertValidEmail(args.publicEmail)
        : undefined,
      whatsapp: args.whatsapp?.trim() || undefined,
      portraitMediaId: args.portraitMediaId,
      resumeMediaId: args.resumeMediaId,
      updatedAt: Date.now(),
    };

    const existing = await ctx.db.query("profile").first();
    const id = existing
      ? (await ctx.db.patch(existing._id, payload), existing._id)
      : await ctx.db.insert("profile", payload);

    // Ensure any portrait or resume media selected for the public profile is published & public
    for (const mediaId of [args.portraitMediaId, args.resumeMediaId]) {
      if (!mediaId) continue;
      const mediaDoc = await ctx.db.get(mediaId);
      if (mediaDoc && (mediaDoc.status !== "published" || !mediaDoc.isPublic)) {
        await ctx.db.patch(mediaId, {
          status: "published",
          isPublic: true,
          updatedAt: Date.now(),
        });
      }
    }

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "profile.updated",
      entityType: "profile",
      entityId: id,
    });

    return id;
  },
});
