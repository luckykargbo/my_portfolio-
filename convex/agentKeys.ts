import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertSafeUrl,
  assertValidHexColor,
  assertValidSlug,
  recordAuditEvent,
} from "./lib/validators";

export const ALLOWED_AGENT_SCOPES = new Set([
  "read:portfolio",
  "write:themes",
  "write:content",
  "write:youtube",
  "write:projects",
  "write:albums",
]);

const ALLOWED_FRAME_STYLES = new Set([
  "none",
  "editorial-border",
  "festive-ribbon",
  "crescent-gold",
  "spring-pastel",
  "double-frame",
]);

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateRawAgentKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `pf_ai_${hex}`;
}

/**
 * Owner-only list of AI agent keys (never returns raw keys or hashes).
 */
export const listAgentKeys = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx, ["owner"]);
    const rows = await ctx.db.query("agentKeys").collect();
    return rows
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((row) => ({
        _id: row._id,
        name: row.name,
        keyPrefix: row.keyPrefix,
        scopes: row.scopes,
        active: row.active,
        createdBy: row.createdBy,
        createdAt: row.createdAt,
        lastUsedAt: row.lastUsedAt,
        revokedAt: row.revokedAt,
      }));
  },
});

/**
 * Owner-only creation of a scoped AI agent access key.
 * Returns the raw key ONCE; only its SHA-256 hash is persisted.
 */
export const createAgentKey = mutation({
  args: {
    name: v.string(),
    scopes: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx, ["owner"]);
    const name = assertNonEmptyText(args.name, "AI Agent name", 2, 80);

    const uniqueScopes = Array.from(
      new Set(args.scopes.filter((s) => ALLOWED_AGENT_SCOPES.has(s)))
    );
    if (uniqueScopes.length === 0) {
      throw new Error("Select at least one valid permission scope.");
    }

    const rawKey = generateRawAgentKey();
    const keyHash = await sha256Hex(rawKey);
    const keyPrefix = `${rawKey.slice(0, 14)}...`;

    const id = await ctx.db.insert("agentKeys", {
      name,
      keyPrefix,
      keyHash,
      scopes: uniqueScopes,
      active: true,
      createdBy: actor.email,
      createdAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "agentKey.created",
      entityType: "agentKeys",
      entityId: id,
      summary: `${name} (${uniqueScopes.join(", ")})`,
    });

    return {
      id,
      rawKey,
      keyPrefix,
      name,
      scopes: uniqueScopes,
    };
  },
});

/**
 * Owner-only revoke or reactivate an AI agent key.
 */
export const setAgentKeyActive = mutation({
  args: {
    id: v.id("agentKeys"),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx, ["owner"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("AI agent key not found.");
    }

    await ctx.db.patch(args.id, {
      active: args.active,
      revokedAt: args.active ? undefined : Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: args.active ? "agentKey.reactivated" : "agentKey.revoked",
      entityType: "agentKeys",
      entityId: args.id,
      summary: `${existing.name} (${existing.keyPrefix})`,
    });

    return args.id;
  },
});

/**
 * Owner-only permanent deletion of an AI agent key.
 */
export const deleteAgentKey = mutation({
  args: {
    id: v.id("agentKeys"),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx, ["owner"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("AI agent key not found.");
    }

    await ctx.db.delete(args.id);

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "agentKey.deleted",
      entityType: "agentKeys",
      entityId: args.id,
      summary: `${existing.name} (${existing.keyPrefix})`,
    });

    return args.id;
  },
});

/**
 * Executes a scoped request authenticated by an owner-issued AI Agent API key.
 * Called server-side by `/api/agent/v1`.
 */
export const executeAgentRequest = mutation({
  args: {
    apiKey: v.string(),
    action: v.string(),
    payloadJson: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const rawKey = args.apiKey.trim();
    if (!rawKey.startsWith("pf_ai_") || rawKey.length < 24) {
      throw new Error("UNAUTHORIZED: Invalid AI access key format.");
    }

    const keyHash = await sha256Hex(rawKey);
    const keyDoc = await ctx.db
      .query("agentKeys")
      .withIndex("by_key_hash", (q) => q.eq("keyHash", keyHash))
      .unique();

    if (!keyDoc || !keyDoc.active) {
      throw new Error("UNAUTHORIZED: AI access key is invalid or revoked.");
    }

    const hasScope = (scope: string) => keyDoc.scopes.includes(scope);
    const now = Date.now();
    await ctx.db.patch(keyDoc._id, { lastUsedAt: now });

    const payload = args.payloadJson ? JSON.parse(args.payloadJson) : {};

    if (args.action === "get_summary") {
      if (!hasScope("read:portfolio")) {
        throw new Error("FORBIDDEN: Key lacks read:portfolio scope.");
      }

      const [profile, homePage, projects, settings] = await Promise.all([
        ctx.db.query("profile").first(),
        ctx.db.query("homePage").first(),
        ctx.db.query("projects").collect(),
        ctx.db.query("siteSettings").collect(),
      ]);

      return {
        ok: true,
        agent: { name: keyDoc.name, scopes: keyDoc.scopes },
        portfolio: {
          profile: profile ? { name: profile.name, headline: profile.headline } : null,
          homePage: homePage
            ? { eyebrow: homePage.eyebrow, headline: homePage.headline }
            : null,
          projectCount: projects.length,
          publishedProjects: projects
            .filter((p) => p.status === "published")
            .map((p) => ({ slug: p.slug, title: p.title, featured: p.featured })),
          themeConfig:
            settings.find((s) => s.key === "theme_config")?.stringValue ?? null,
          youtubeVideos:
            settings.find((s) => s.key === "youtube_videos")?.stringValue ?? null,
        },
        availableActions: [
          "get_summary",
          "set_theme",
          "toggle_thunder",
          "update_homepage_copy",
          "upsert_youtube_videos",
          "create_project",
          "create_album",
        ],
      };
    }

    if (args.action === "set_theme") {
      if (!hasScope("write:themes")) {
        throw new Error("FORBIDDEN: Key lacks write:themes scope.");
      }
      const frameStyle = String(payload.frameStyle ?? "none");
      if (!ALLOWED_FRAME_STYLES.has(frameStyle)) {
        throw new Error("BAD_REQUEST: Unsupported frameStyle.");
      }
      const layoutMode =
        payload.layoutMode === "agentic-dark" ? "agentic-dark" : "editorial";

      const sanitized = {
        id: assertNonEmptyText(String(payload.id ?? "agent-theme"), "Theme ID", 2, 80),
        name: assertNonEmptyText(String(payload.name ?? "Agent Theme"), "Theme name", 2, 120),
        category: assertNonEmptyText(String(payload.category ?? "editorial"), "Category", 2, 40),
        frameStyle,
        layoutMode,
        occasionBanner: String(payload.occasionBanner ?? "").trim().slice(0, 120),
        colors: {
          canvas: assertValidHexColor(String(payload.colors?.canvas ?? "#FFFFFF"), "canvas"),
          surface: assertValidHexColor(String(payload.colors?.surface ?? "#F6F8FB"), "surface"),
          ink: assertValidHexColor(String(payload.colors?.ink ?? "#172033"), "ink"),
          muted: assertValidHexColor(String(payload.colors?.muted ?? "#657187"), "muted"),
          accent: assertValidHexColor(String(payload.colors?.accent ?? "#3478F6"), "accent"),
          accentSoft: assertValidHexColor(
            String(payload.colors?.accentSoft ?? "#EAF1FF"),
            "accentSoft"
          ),
          border: assertValidHexColor(String(payload.colors?.border ?? "#E3E8EF"), "border"),
        },
        thunderEffects: {
          enabled: Boolean(payload.thunderEffects?.enabled ?? false),
          globalSparks: Boolean(payload.thunderEffects?.globalSparks ?? false),
          figureMode:
            payload.thunderEffects?.figureMode === "skull" ||
            payload.thunderEffects?.figureMode === "robot"
              ? payload.thunderEffects.figureMode
              : "auto",
        },
      };

      const existing = await ctx.db
        .query("siteSettings")
        .withIndex("by_key", (q) => q.eq("key", "theme_config"))
        .unique();

      const settingPayload = {
        key: "theme_config",
        valueType: "string" as const,
        stringValue: JSON.stringify(sanitized),
        booleanValue: undefined,
        updatedAt: now,
      };

      const id = existing
        ? (await ctx.db.patch(existing._id, settingPayload), existing._id)
        : await ctx.db.insert("siteSettings", settingPayload);

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.theme_updated",
        entityType: "siteSettings",
        entityId: id,
        summary: `${sanitized.name} (${sanitized.layoutMode})`,
      });

      return { ok: true, appliedTheme: sanitized };
    }

    if (args.action === "toggle_thunder") {
      if (!hasScope("write:themes")) {
        throw new Error("FORBIDDEN: Key lacks write:themes scope.");
      }

      const existing = await ctx.db
        .query("siteSettings")
        .withIndex("by_key", (q) => q.eq("key", "theme_config"))
        .unique();

      const current = existing?.stringValue
        ? JSON.parse(existing.stringValue)
        : {
            id: "editorial-blue",
            name: "Editorial Studio Blue (Default)",
            category: "editorial",
            frameStyle: "none",
            layoutMode: "editorial",
            occasionBanner: "",
            colors: {
              canvas: "#FFFFFF",
              surface: "#F6F8FB",
              ink: "#172033",
              muted: "#657187",
              accent: "#3478F6",
              accentSoft: "#EAF1FF",
              border: "#E3E8EF",
            },
          };

      const enabled = Boolean(payload.enabled);
      current.thunderEffects = {
        enabled,
        globalSparks: enabled ? Boolean(payload.globalSparks ?? true) : false,
        figureMode:
          payload.figureMode === "skull" || payload.figureMode === "robot"
            ? payload.figureMode
            : "auto",
      };

      const settingPayload = {
        key: "theme_config",
        valueType: "string" as const,
        stringValue: JSON.stringify(current),
        booleanValue: undefined,
        updatedAt: now,
      };

      const id = existing
        ? (await ctx.db.patch(existing._id, settingPayload), existing._id)
        : await ctx.db.insert("siteSettings", settingPayload);

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.thunder_toggled",
        entityType: "siteSettings",
        entityId: id,
        summary: `enabled=${enabled}`,
      });

      return { ok: true, thunderEffects: current.thunderEffects };
    }

    if (args.action === "update_homepage_copy") {
      if (!hasScope("write:content")) {
        throw new Error("FORBIDDEN: Key lacks write:content scope.");
      }

      const existing = await ctx.db.query("homePage").first();
      if (!existing) {
        throw new Error("BAD_REQUEST: Initialize Homepage in CMS first.");
      }

      const patch: Record<string, unknown> = { updatedAt: now };
      if (typeof payload.eyebrow === "string") {
        patch.eyebrow = assertNonEmptyText(payload.eyebrow, "Eyebrow", 2, 120);
      }
      if (typeof payload.headline === "string") {
        patch.headline = assertNonEmptyText(payload.headline, "Headline", 4, 200);
      }
      if (typeof payload.intro === "string") {
        patch.intro = assertNonEmptyText(payload.intro, "Intro", 10, 600);
      }

      await ctx.db.patch(existing._id, patch);

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.homepage_updated",
        entityType: "homePage",
        entityId: existing._id,
        summary: "Updated homepage copy via AI key",
      });

      return { ok: true, updatedFields: Object.keys(patch) };
    }

    if (args.action === "upsert_youtube_videos") {
      if (!hasScope("write:youtube")) {
        throw new Error("FORBIDDEN: Key lacks write:youtube scope.");
      }
      if (!Array.isArray(payload.videos) || payload.videos.length > 24) {
        throw new Error("BAD_REQUEST: Provide videos array (max 24).");
      }

      const sanitized = payload.videos.map(
        (video: Record<string, unknown>, idx: number) => ({
          id: assertNonEmptyText(String(video.id ?? `yt-ai-${idx}`), "Video ID", 2, 80),
          title: assertNonEmptyText(String(video.title ?? "YouTube Video"), "Title", 2, 120),
          url: assertSafeUrl(String(video.url ?? ""), false),
          description: String(video.description ?? "").trim().slice(0, 240),
          isShort: Boolean(video.isShort),
          visible: video.visible !== false,
        })
      );

      const existing = await ctx.db
        .query("siteSettings")
        .withIndex("by_key", (q) => q.eq("key", "youtube_videos"))
        .unique();

      const settingPayload = {
        key: "youtube_videos",
        valueType: "string" as const,
        stringValue: JSON.stringify(sanitized),
        booleanValue: undefined,
        updatedAt: now,
      };

      const id = existing
        ? (await ctx.db.patch(existing._id, settingPayload), existing._id)
        : await ctx.db.insert("siteSettings", settingPayload);

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.youtube_updated",
        entityType: "siteSettings",
        entityId: id,
        summary: `${sanitized.length} video(s)`,
      });

      return { ok: true, count: sanitized.length };
    }

    if (args.action === "create_project") {
      if (!hasScope("write:projects")) {
        throw new Error("FORBIDDEN: Key lacks write:projects scope.");
      }

      const slug = assertValidSlug(String(payload.slug ?? ""));
      const existing = await ctx.db
        .query("projects")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (existing) {
        throw new Error(`BAD_REQUEST: Project slug "${slug}" already exists.`);
      }

      const status =
        payload.status === "published" || payload.status === "archived"
          ? payload.status
          : "draft";
      const projectType =
        payload.projectType === "flagship" ||
        payload.projectType === "collaboration" ||
        payload.projectType === "experiment"
          ? payload.projectType
          : "independent";

      const allowedCategories = new Set([
        "web",
        "mobile",
        "full-stack",
        "data",
        "design",
        "security",
      ]);
      const category = (
        allowedCategories.has(String(payload.category))
          ? String(payload.category)
          : "web"
      ) as "web" | "mobile" | "full-stack" | "data" | "design" | "security";

      const id = await ctx.db.insert("projects", {
        title: assertNonEmptyText(String(payload.title ?? ""), "Title", 2, 120),
        slug,
        summary: assertNonEmptyText(String(payload.summary ?? ""), "Summary", 6, 300),
        description: assertNonEmptyText(
          String(payload.description ?? payload.summary ?? ""),
          "Description",
          6,
          6000
        ),
        category,
        projectType,
        ownerContribution: assertNonEmptyText(
          String(payload.ownerContribution ?? "Architecture and full-stack implementation"),
          "Contribution",
          4,
          400
        ),
        collaborationNote: payload.teamDetails
          ? String(payload.teamDetails).trim().slice(0, 300)
          : undefined,
        technologies: Array.isArray(payload.technologies)
          ? payload.technologies.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 15)
          : [],
        mediaIds: [],
        liveUrl: payload.liveUrl ? assertSafeUrl(String(payload.liveUrl), false) : undefined,
        repoUrl: payload.githubUrl ? assertSafeUrl(String(payload.githubUrl), false) : undefined,
        featured: Boolean(payload.featured),
        status,
        sortOrder: Number(payload.sortOrder ?? 10),
        updatedAt: now,
      });

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.project_created",
        entityType: "projects",
        entityId: id,
        summary: `${slug} (${status})`,
      });

      return { ok: true, id, slug, status };
    }

    if (args.action === "create_album") {
      if (!hasScope("write:albums")) {
        throw new Error("FORBIDDEN: Key lacks write:albums scope.");
      }

      const slug = assertValidSlug(String(payload.slug ?? ""));
      const existing = await ctx.db
        .query("albums")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (existing) {
        throw new Error(`BAD_REQUEST: Album slug "${slug}" already exists.`);
      }

      const status =
        payload.status === "published" || payload.status === "archived"
          ? payload.status
          : "published";

      const id = await ctx.db.insert("albums", {
        title: assertNonEmptyText(String(payload.title ?? ""), "Title", 2, 120),
        slug,
        description: assertNonEmptyText(
          String(payload.description ?? "Photography album"),
          "Description",
          4,
          1000
        ),
        categoryLabel: assertNonEmptyText(
          String(payload.categoryLabel ?? "Personal Highlights"),
          "Category",
          2,
          60
        ),
        visible: payload.visible !== false,
        status,
        sortOrder: Number(payload.sortOrder ?? 10),
        createdAt: now,
        updatedAt: now,
      });

      await recordAuditEvent(ctx, {
        actorId: `agent:${keyDoc._id}`,
        actorEmail: `ai-agent:${keyDoc.name}`,
        action: "agent.album_created",
        entityType: "albums",
        entityId: id,
        summary: `${slug} (${status})`,
      });

      return { ok: true, id, slug, status };
    }

    throw new Error(`BAD_REQUEST: Unsupported action "${args.action}".`);
  },
});
