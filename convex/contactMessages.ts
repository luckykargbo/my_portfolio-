import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { messageStatusValidator } from "./schema";
import { requireAdmin } from "./lib/auth";
import {
  assertNonEmptyText,
  assertValidEmail,
  recordAuditEvent,
} from "./lib/validators";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 3;

/**
 * Public contact submission mutation with server-side input validation,
 * honeypot spam check, and per-email rate limiting.
 * Never exposes existing contact messages publicly.
 */
export const submitContactMessage = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
    honeypot: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Reject automated bots filling hidden honeypot field
    if (args.honeypot && args.honeypot.trim().length > 0) {
      throw new Error("Unable to process submission.");
    }

    const name = assertNonEmptyText(args.name, "Name", 2, 120);
    const email = assertValidEmail(args.email);
    const subject = assertNonEmptyText(args.subject, "Subject", 3, 180);
    const message = assertNonEmptyText(args.message, "Message", 10, 4000);

    const now = Date.now();
    const windowStart = now - RATE_LIMIT_WINDOW_MS;
    const rateLimitKey = email;

    const recentSubmissions = await ctx.db
      .query("contactMessages")
      .withIndex("by_rate_limit_key", (q) =>
        q.eq("rateLimitKey", rateLimitKey).gte("createdAt", windowStart)
      )
      .collect();

    if (recentSubmissions.length >= MAX_SUBMISSIONS_PER_WINDOW) {
      throw new Error(
        "Too many messages sent recently. Please wait 15 minutes before sending another."
      );
    }

    await ctx.db.insert("contactMessages", {
      name,
      email,
      subject,
      message,
      status: "unread",
      rateLimitKey,
      createdAt: now,
    });

    return { accepted: true };
  },
});

export const listContactMessages = query({
  args: {
    paginationOpts: paginationOptsValidator,
    statusFilter: v.optional(messageStatusValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    if (args.statusFilter) {
      const status = args.statusFilter;
      return await ctx.db
        .query("contactMessages")
        .withIndex("by_status_created_at", (q) => q.eq("status", status))
        .order("desc")
        .paginate(args.paginationOpts);
    }

    return await ctx.db
      .query("contactMessages")
      .withIndex("by_created_at")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const updateContactMessageStatus = mutation({
  args: {
    id: v.id("contactMessages"),
    status: messageStatusValidator,
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Message not found.");

    await ctx.db.patch(args.id, { status: args.status });
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "contactMessage.status_updated",
      entityType: "contactMessages",
      entityId: args.id,
      summary: args.status,
    });
  },
});

export const deleteContactMessage = mutation({
  args: { id: v.id("contactMessages") },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Message not found.");

    await ctx.db.delete(args.id);
    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "contactMessage.deleted",
      entityType: "contactMessages",
      entityId: args.id,
      summary: existing.email,
    });
  },
});
