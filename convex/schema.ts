import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const publicationStatusValidator = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived")
);

export const adminRoleValidator = v.union(
  v.literal("owner"),
  v.literal("editor")
);

export const projectCategoryValidator = v.union(
  v.literal("web"),
  v.literal("mobile"),
  v.literal("full-stack"),
  v.literal("data"),
  v.literal("design"),
  v.literal("security")
);

export const projectTypeValidator = v.union(
  v.literal("flagship"),
  v.literal("independent"),
  v.literal("collaboration"),
  v.literal("experiment")
);

export const mediaTypeValidator = v.union(
  v.literal("image"),
  v.literal("video"),
  v.literal("document")
);

export const messageStatusValidator = v.union(
  v.literal("unread"),
  v.literal("read"),
  v.literal("archived")
);

export const settingValueTypeValidator = v.union(
  v.literal("string"),
  v.literal("boolean"),
  v.literal("url")
);

export default defineSchema({
  admins: defineTable({
    authSubject: v.string(),
    email: v.string(),
    role: adminRoleValidator,
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_auth_subject", ["authSubject"])
    .index("by_email", ["email"])
    .index("by_active", ["active"]),

  profile: defineTable({
    name: v.string(),
    headline: v.string(),
    biography: v.string(),
    location: v.optional(v.string()),
    publicEmail: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    portraitMediaId: v.optional(v.id("media")),
    resumeMediaId: v.optional(v.id("media")),
    updatedAt: v.number(),
  }),

  homePage: defineTable({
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
    updatedAt: v.number(),
  }),

  projects: defineTable({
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
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_order", ["status", "sortOrder"])
    .index("by_featured_status", ["featured", "status"]),

  disciplines: defineTable({
    name: v.string(),
    slug: v.string(),
    summary: v.string(),
    description: v.string(),
    icon: v.string(),
    focusAreas: v.array(v.string()),
    visible: v.boolean(),
    sortOrder: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_visible_order", ["visible", "sortOrder"]),

  technologies: defineTable({
    name: v.string(),
    category: v.string(),
    icon: v.optional(v.string()),
    visible: v.boolean(),
    sortOrder: v.number(),
    disciplineId: v.optional(v.id("disciplines")),
  })
    .index("by_visible_order", ["visible", "sortOrder"])
    .index("by_discipline", ["disciplineId", "sortOrder"]),

  albums: defineTable({
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    categoryLabel: v.string(),
    coverMediaId: v.optional(v.id("media")),
    visible: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_order", ["status", "sortOrder"]),

  media: defineTable({
    title: v.string(),
    type: mediaTypeValidator,
    storageId: v.optional(v.id("_storage")),
    objectKey: v.optional(v.string()),
    mimeType: v.string(),
    sizeBytes: v.number(),
    altText: v.string(),
    caption: v.optional(v.string()),
    albumId: v.optional(v.id("albums")),
    isPublic: v.boolean(),
    status: publicationStatusValidator,
    sortOrder: v.number(),
    uploadedBy: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_album_order", ["albumId", "sortOrder"])
    .index("by_status_public", ["status", "isPublic", "createdAt"])
    .index("by_type", ["type", "createdAt"]),

  timelineEntries: defineTable({
    title: v.string(),
    description: v.string(),
    dateLabel: v.string(),
    mediaIds: v.array(v.id("media")),
    visible: v.boolean(),
    sortOrder: v.number(),
  }).index("by_visible_order", ["visible", "sortOrder"]),

  resources: defineTable({
    title: v.string(),
    slug: v.string(),
    summary: v.string(),
    content: v.string(),
    category: v.string(),
    tags: v.array(v.string()),
    coverMediaId: v.optional(v.id("media")),
    status: publicationStatusValidator,
    publishedAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_published", ["status", "publishedAt"]),

  contactMessages: defineTable({
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
    status: messageStatusValidator,
    rateLimitKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_created_at", ["createdAt"])
    .index("by_status_created_at", ["status", "createdAt"])
    .index("by_rate_limit_key", ["rateLimitKey", "createdAt"]),

  siteSettings: defineTable({
    key: v.string(),
    valueType: settingValueTypeValidator,
    stringValue: v.optional(v.string()),
    booleanValue: v.optional(v.boolean()),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  auditEvents: defineTable({
    actorId: v.string(),
    actorEmail: v.optional(v.string()),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    summary: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_created_at", ["createdAt"])
    .index("by_entity", ["entityType", "entityId"]),

  agentKeys: defineTable({
    name: v.string(),
    keyPrefix: v.string(),
    keyHash: v.string(),
    scopes: v.array(v.string()),
    active: v.boolean(),
    createdBy: v.string(),
    createdAt: v.number(),
    lastUsedAt: v.optional(v.number()),
    revokedAt: v.optional(v.number()),
  })
    .index("by_key_hash", ["keyHash"])
    .index("by_active", ["active"]),

  invitations: defineTable({
    code: v.string(),
    batchCode: v.optional(v.string()),
    hostPin: v.optional(v.string()),
    occasion: v.string(),
    format: v.string(),
    year: v.string(),
    recipient: v.string(),
    requiredUsername: v.optional(v.string()),
    title: v.string(),
    message: v.string(),
    secondPageMessage: v.optional(v.string()),
    photoUrls: v.array(v.string()),
    voiceUrl: v.optional(v.string()),
    brandName: v.optional(v.string()),
    logoUrl: v.optional(v.string()),
    sender: v.string(),
    eventDate: v.optional(v.string()),
    venue: v.optional(v.string()),
    expiresAt: v.optional(v.string()),
    maxUses: v.number(), // 0 = unlimited, 1 = one-time, 2 = two-time, etc.
    usedCount: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_batch_code", ["batchCode"]),
});
