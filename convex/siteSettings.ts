import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { settingValueTypeValidator } from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertSafeUrl,
  assertValidHexColor,
  recordAuditEvent,
} from "./lib/validators";

const ALLOWED_FRAME_STYLES = new Set([
  "none",
  "editorial-border",
  "festive-ribbon",
  "crescent-gold",
  "spring-pastel",
  "double-frame",
]);

/**
 * Public read of configured site settings (e.g., social links, feature toggles).
 */
export const getPublicSiteSettings = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("siteSettings").collect();
    return rows.map((row) => ({
      key: row.key,
      valueType: row.valueType,
      stringValue: row.stringValue,
      booleanValue: row.booleanValue,
    }));
  },
});

export const listAdminSiteSettings = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("siteSettings").collect();
  },
});

export const upsertSiteSetting = mutation({
  args: {
    key: v.string(),
    valueType: settingValueTypeValidator,
    stringValue: v.optional(v.string()),
    booleanValue: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const key = assertNonEmptyText(args.key, "Setting key", 2, 80);

    let sanitizedString = args.stringValue?.trim();
    if (args.valueType === "url" && sanitizedString) {
      sanitizedString = assertSafeUrl(sanitizedString, false);
    }

    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();

    const payload = {
      key,
      valueType: args.valueType,
      stringValue: args.valueType === "boolean" ? undefined : sanitizedString,
      booleanValue: args.valueType === "boolean" ? Boolean(args.booleanValue) : undefined,
      updatedAt: Date.now(),
    };

    const id = existing
      ? (await ctx.db.patch(existing._id, payload), existing._id)
      : await ctx.db.insert("siteSettings", payload);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "siteSettings.updated",
      entityType: "siteSettings",
      entityId: id,
      summary: key,
    });

    return id;
  },
});

/**
 * Validates and persists the active website theme, color palette, frame style,
 * and optional seasonal occasion banner as structured JSON under `theme_config`.
 */
export const upsertThemeConfig = mutation({
  args: {
    id: v.string(),
    name: v.string(),
    category: v.string(),
    frameStyle: v.string(),
    layoutMode: v.optional(
      v.union(
        v.literal("editorial"),
        v.literal("agentic-dark"),
        v.literal("magazine-cutout")
      )
    ),
    glassMode: v.optional(v.boolean()),
    occasionBanner: v.optional(v.string()),
    colors: v.object({
      canvas: v.string(),
      surface: v.string(),
      ink: v.string(),
      muted: v.string(),
      accent: v.string(),
      accentSoft: v.string(),
      border: v.string(),
    }),
    thunderEffects: v.optional(
      v.object({
        enabled: v.boolean(),
        globalSparks: v.boolean(),
        figureMode: v.union(
          v.literal("auto"),
          v.literal("skull"),
          v.literal("robot"),
          v.literal("hacker")
        ),
      })
    ),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);

    if (!ALLOWED_FRAME_STYLES.has(args.frameStyle)) {
      throw new Error("Unsupported website frame style.");
    }

    const sanitized = {
      id: assertNonEmptyText(args.id, "Theme ID", 2, 80),
      name: assertNonEmptyText(args.name, "Theme name", 2, 120),
      category: assertNonEmptyText(args.category, "Theme category", 2, 40),
      frameStyle: args.frameStyle,
      layoutMode: args.layoutMode ?? ("editorial" as const),
      glassMode: Boolean(args.glassMode),
      occasionBanner: args.occasionBanner?.trim().slice(0, 120) ?? "",
      colors: {
        canvas: assertValidHexColor(args.colors.canvas, "Canvas color"),
        surface: assertValidHexColor(args.colors.surface, "Surface color"),
        ink: assertValidHexColor(args.colors.ink, "Primary text color"),
        muted: assertValidHexColor(args.colors.muted, "Secondary text color"),
        accent: assertValidHexColor(args.colors.accent, "Accent color"),
        accentSoft: assertValidHexColor(args.colors.accentSoft, "Soft accent color"),
        border: assertValidHexColor(args.colors.border, "Border color"),
      },
      thunderEffects: args.thunderEffects ?? {
        enabled: false,
        globalSparks: false,
        figureMode: "auto" as const,
      },
    };

    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "theme_config"))
      .unique();

    const payload = {
      key: "theme_config",
      valueType: "string" as const,
      stringValue: JSON.stringify(sanitized),
      booleanValue: undefined,
      updatedAt: Date.now(),
    };

    const id = existing
      ? (await ctx.db.patch(existing._id, payload), existing._id)
      : await ctx.db.insert("siteSettings", payload);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "theme.updated",
      entityType: "siteSettings",
      entityId: id,
      summary: `${sanitized.name} (${sanitized.frameStyle})`,
    });

    return id;
  },
});

/**
 * Validates and saves the owner's Watch from YouTube video list under `youtube_videos`.
 */
export const upsertYoutubeVideos = mutation({
  args: {
    videos: v.array(
      v.object({
        id: v.string(),
        title: v.string(),
        url: v.string(),
        description: v.optional(v.string()),
        isShort: v.optional(v.boolean()),
        visible: v.boolean(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);

    if (args.videos.length > 24) {
      throw new Error("Maximum of 24 YouTube videos allowed.");
    }

    const sanitized = args.videos.map((video) => {
      const safeUrl = assertSafeUrl(video.url, false);
      return {
        id: assertNonEmptyText(video.id, "Video ID", 2, 80),
        title: assertNonEmptyText(video.title, "Video title", 2, 120),
        url: safeUrl,
        description: video.description?.trim().slice(0, 240) ?? "",
        isShort: Boolean(video.isShort),
        visible: Boolean(video.visible),
      };
    });

    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "youtube_videos"))
      .unique();

    const payload = {
      key: "youtube_videos",
      valueType: "string" as const,
      stringValue: JSON.stringify(sanitized),
      booleanValue: undefined,
      updatedAt: Date.now(),
    };

    const id = existing
      ? (await ctx.db.patch(existing._id, payload), existing._id)
      : await ctx.db.insert("siteSettings", payload);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "youtube.updated",
      entityType: "siteSettings",
      entityId: id,
      summary: `${sanitized.length} video(s)`,
    });

    return id;
  },
});
