import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertSafeUrl,
  recordAuditEvent,
} from "./lib/validators";

export const getPublicHomePage = query({
  args: {},
  handler: async (ctx) => {
    const record = await ctx.db.query("homePage").first();
    if (!record) return null;

    const heroMedia = record.heroMediaId
      ? await ctx.db.get(record.heroMediaId)
      : null;

    const heroImageUrl =
      heroMedia &&
      heroMedia.isPublic &&
      heroMedia.status === "published" &&
      heroMedia.storageId
        ? await ctx.storage.getUrl(heroMedia.storageId)
        : null;

    return {
      eyebrow: record.eyebrow,
      headline: record.headline,
      intro: record.intro,
      heroImageUrl,
      heroImageAlt: heroMedia?.altText ?? null,
      heroImageCaption: heroMedia?.caption ?? null,
      primaryCtaLabel: record.primaryCtaLabel,
      primaryCtaHref: record.primaryCtaHref,
      secondaryCtaLabel: record.secondaryCtaLabel,
      secondaryCtaHref: record.secondaryCtaHref,
      sectionVisibility: record.sectionVisibility,
      updatedAt: record.updatedAt,
    };
  },
});

export const getAdminHomePage = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("homePage").first();
  },
});

export const upsertHomePage = mutation({
  args: {
    eyebrow: v.string(),
    headline: v.string(),
    intro: v.string(),
    heroMediaId: v.optional(v.id("media")),
    primaryCtaLabel: v.string(),
    primaryCtaHref: v.string(),
    secondaryCtaLabel: v.string(),
    secondaryCtaHref: v.string(),
    sectionVisibility: v.object({
      showFeaturedProjects: v.boolean(),
      showDisciplines: v.boolean(),
      showTechnologies: v.boolean(),
      showGalleryPreview: v.boolean(),
      showAboutPreview: v.boolean(),
      showLearningPreview: v.boolean(),
    }),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);

    const payload = {
      eyebrow: assertNonEmptyText(args.eyebrow, "Eyebrow", 2, 120),
      headline: assertNonEmptyText(args.headline, "Homepage headline", 5, 220),
      intro: assertNonEmptyText(args.intro, "Homepage intro", 10, 1500),
      heroMediaId: args.heroMediaId,
      primaryCtaLabel: assertNonEmptyText(args.primaryCtaLabel, "Primary CTA label", 2, 60),
      primaryCtaHref:
        assertSafeUrl(args.primaryCtaHref, true) ?? "/projects",
      secondaryCtaLabel: assertNonEmptyText(args.secondaryCtaLabel, "Secondary CTA label", 2, 60),
      secondaryCtaHref:
        assertSafeUrl(args.secondaryCtaHref, true) ?? "/contact",
      sectionVisibility: args.sectionVisibility,
      updatedAt: Date.now(),
    };

    const existing = await ctx.db.query("homePage").first();
    const id = existing
      ? (await ctx.db.patch(existing._id, payload), existing._id)
      : await ctx.db.insert("homePage", payload);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "homePage.updated",
      entityType: "homePage",
      entityId: id,
    });

    return id;
  },
});
