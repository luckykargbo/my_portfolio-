import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { assertNonEmptyText, recordAuditEvent } from "./lib/validators";

function generatePassCode(): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `PASS-${hex}`;
}

function isDateExpired(expiresAt?: string): boolean {
  if (!expiresAt || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return false;
  return Date.now() > Date.parse(`${expiresAt}T23:59:59`);
}

export const generateVoiceUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const resolveVoiceUploadUrl = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const url = await ctx.storage.getUrl(args.storageId);
    if (!url) {
      throw new Error("Could not resolve uploaded voice note URL.");
    }
    return { url };
  },
});

export const listAdminInvitations = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("invitations").collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt).slice(0, 50);
  },
});

export const createInvitation = mutation({
  args: {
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
    maxUses: v.number(),
    quantity: v.optional(v.number()),
    hostPin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const maxUses = Math.max(0, Math.min(100, Math.floor(args.maxUses)));
    const count = Math.max(1, Math.min(25, Math.floor(args.quantity ?? 1)));
    const batchCode = `EVT-${generatePassCode().slice(5)}`;
    const hostPin = args.hostPin?.trim().slice(0, 24) || undefined;
    const codes: string[] = [];
    let firstId = "";

    for (let i = 0; i < count; i += 1) {
      const code = generatePassCode();
      const recipientLabel =
        count > 1 ? `${args.recipient.trim()} #${i + 1}` : args.recipient.trim();

      const id = await ctx.db.insert("invitations", {
        code,
        batchCode,
        hostPin,
        occasion: assertNonEmptyText(args.occasion, "Occasion", 2, 40),
        format: assertNonEmptyText(args.format, "Format", 2, 30),
        year: args.year.trim().slice(0, 12) || "2027",
        recipient: assertNonEmptyText(recipientLabel, "Recipient", 1, 80),
        requiredUsername: args.requiredUsername?.trim() || undefined,
        title: assertNonEmptyText(args.title, "Title", 2, 120),
        message: assertNonEmptyText(args.message, "Message", 2, 600),
        secondPageMessage: args.secondPageMessage?.trim().slice(0, 400) || undefined,
        photoUrls: args.photoUrls.slice(0, 4),
        voiceUrl:
          args.voiceUrl && /^https?:\/\//i.test(args.voiceUrl.trim())
            ? args.voiceUrl.trim().slice(0, 500)
            : undefined,
        brandName: args.brandName?.trim().slice(0, 80) || undefined,
        logoUrl: args.logoUrl?.trim().slice(0, 300) || undefined,
        sender: assertNonEmptyText(args.sender, "Sender", 1, 80),
        eventDate: args.eventDate?.trim().slice(0, 80) || undefined,
        venue: args.venue?.trim().slice(0, 100) || undefined,
        expiresAt:
          args.expiresAt && /^\d{4}-\d{2}-\d{2}$/.test(args.expiresAt.trim())
            ? args.expiresAt.trim()
            : undefined,
        maxUses,
        usedCount: 0,
        active: true,
        createdAt: Date.now(),
      });
      if (!firstId) firstId = id;
      codes.push(code);
    }

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "invitation.created",
      entityType: "invitations",
      entityId: firstId,
      summary: `${batchCode} (${count} ticket(s), ${args.occasion}, maxUses=${maxUses})`,
    });

    return { id: firstId, code: codes[0], codes, batchCode };
  },
});

/**
 * Event host / party-owner verification: checks hostPin for a batch and lists
 * all tickets in that batch so the host can scan & see who is invited.
 */
export const verifyHostBatch = query({
  args: {
    batchCode: v.string(),
    hostPin: v.string(),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("invitations")
      .withIndex("by_batch_code", (q) =>
        q.eq("batchCode", args.batchCode.trim().toUpperCase())
      )
      .collect();

    if (rows.length === 0) {
      return { authorized: false as const, error: "Event batch not found." };
    }

    const expectedPin = rows[0].hostPin;
    if (!expectedPin || expectedPin !== args.hostPin.trim()) {
      return { authorized: false as const, error: "Invalid host PIN." };
    }

    return {
      authorized: true as const,
      batchCode: rows[0].batchCode,
      eventTitle: rows[0].title,
      tickets: rows.map((r) => ({
        code: r.code,
        recipient: r.recipient,
        requiredUsername: r.requiredUsername ?? null,
        maxUses: r.maxUses,
        usedCount: r.usedCount,
        active: r.active,
        expired: !r.active || isDateExpired(r.expiresAt),
        expiresAt: r.expiresAt ?? null,
      })),
    };
  },
});

export const revokeInvitation = mutation({
  args: { id: v.id("invitations") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Invitation not found.");
    await ctx.db.patch(args.id, { active: false });
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "invitation.revoked",
      entityType: "invitations",
      entityId: args.id,
      summary: existing.code,
    });
    return args.id;
  },
});

/**
 * Public safe metadata check (never reveals private card content before claim).
 */
export const getInvitationStatus = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("invitations")
      .withIndex("by_code", (q) => q.eq("code", args.code.trim().toUpperCase()))
      .unique();

    if (!row) return { exists: false as const };

    const expired = !row.active || isDateExpired(row.expiresAt);
    const exhausted = row.maxUses > 0 && row.usedCount >= row.maxUses;

    return {
      exists: true as const,
      code: row.code,
      occasion: row.occasion,
      format: row.format,
      year: row.year,
      recipient: row.recipient,
      sender: row.sender,
      requiresUsername: Boolean(row.requiredUsername),
      expiresAt: row.expiresAt,
      maxUses: row.maxUses,
      usedCount: row.usedCount,
      expired,
      exhausted,
    };
  },
});

/**
 * Unlocks a tracked/username-locked invitation and increments its usage count.
 */
export const claimInvitation = mutation({
  args: {
    code: v.string(),
    username: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("invitations")
      .withIndex("by_code", (q) => q.eq("code", args.code.trim().toUpperCase()))
      .unique();

    if (!row || !row.active) {
      throw new Error("This invitation pass is invalid or has been revoked.");
    }
    if (isDateExpired(row.expiresAt)) {
      throw new Error(`This invitation pass expired on ${row.expiresAt}.`);
    }
    if (row.maxUses > 0 && row.usedCount >= row.maxUses) {
      throw new Error(
        `This pass reached its maximum usage limit (${row.maxUses} ${row.maxUses === 1 ? "use" : "uses"}).`
      );
    }
    if (row.requiredUsername) {
      const supplied = (args.username ?? "").trim().toLowerCase();
      if (supplied !== row.requiredUsername.trim().toLowerCase()) {
        throw new Error(
          "Incorrect username. Enter the exact recipient username to unlock this pass."
        );
      }
    }

    const nextCount = row.usedCount + 1;
    await ctx.db.patch(row._id, { usedCount: nextCount });

    return {
      occasion: row.occasion,
      format: row.format,
      year: row.year,
      recipient: row.recipient,
      title: row.title,
      message: row.message,
      secondPageMessage: row.secondPageMessage,
      photoUrls: row.photoUrls,
      voiceUrl: row.voiceUrl,
      brandName: row.brandName,
      logoUrl: row.logoUrl,
      sender: row.sender,
      eventDate: row.eventDate,
      venue: row.venue,
      expiresAt: row.expiresAt,
      ticketCode: row.code,
      usedCount: nextCount,
      maxUses: row.maxUses,
    };
  },
});
