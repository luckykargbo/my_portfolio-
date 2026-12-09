import { v } from "convex/values";
import {
  internalMutation,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server";
import { adminRoleValidator } from "./schema";
import { getAuthenticatedAdmin, requireAdmin } from "./lib/auth";
import type { AdminRole } from "./lib/permissions";
import { assertValidEmail, recordAuditEvent } from "./lib/validators";

/**
 * Returns only the caller's own active admin status (never exposes other admin records).
 */
export const getCurrentAdmin = query({
  args: {},
  handler: async (ctx) => {
    const admin = await getAuthenticatedAdmin(ctx);
    if (!admin) return null;
    return {
      _id: admin._id,
      email: admin.email,
      role: admin.role,
      active: admin.active,
    };
  },
});

/**
 * Owner-only list of configured admin accounts.
 */
export const listAdmins = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx, ["owner"]);
    return await ctx.db.query("admins").collect();
  },
});

const PLACEHOLDER_AUTH_SUBJECTS = new Set([
  "user_YOUR_ID",
  "user_YOUR_REAL_ID",
  "user_YOUR_CLERK_ID",
  "user_PASTE_ACTUAL_ID_HERE",
]);

/**
 * Internal-only CLI/server bootstrap for creating the initial owner account.
 * Cannot be invoked from public client code.
 */
export const bootstrapOwner = internalMutation({
  args: {
    authSubject: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const existingOwner = await ctx.db
      .query("admins")
      .withIndex("by_active", (q) => q.eq("active", true))
      .first();

    const subject = args.authSubject.trim();
    const email = assertValidEmail(args.email);

    if (existingOwner) {
      if (
        PLACEHOLDER_AUTH_SUBJECTS.has(existingOwner.authSubject) &&
        subject &&
        !PLACEHOLDER_AUTH_SUBJECTS.has(subject)
      ) {
        await ctx.db.patch(existingOwner._id, {
          authSubject: subject,
          email,
        });
        await recordAuditEvent(ctx, {
          actorId: subject,
          actorEmail: email,
          action: "admin.bootstrap_owner_linked",
          entityType: "admins",
          entityId: existingOwner._id,
        });
        return existingOwner._id;
      }
      throw new Error("An active admin already exists. Manage roles via the owner dashboard.");
    }

    const id = await ctx.db.insert("admins", {
      authSubject: subject,
      email,
      role: "owner",
      active: true,
      createdAt: Date.now(),
    });

    await recordAuditEvent(ctx, {
      actorId: subject,
      actorEmail: email,
      action: "admin.bootstrap_owner",
      entityType: "admins",
      entityId: id,
    });

    return id;
  },
});

async function upsertAdminRecord(
  ctx: MutationCtx,
  actor: { authSubject: string; email: string },
  args: { authSubject: string; email: string; role: AdminRole; active: boolean },
  enforceSelfProtection: boolean
) {
  const subject = args.authSubject.trim();
  if (!subject) {
    throw new Error("authSubject is required.");
  }
  const email = assertValidEmail(args.email);

  const existing = await ctx.db
    .query("admins")
    .withIndex("by_auth_subject", (q) => q.eq("authSubject", subject))
    .unique();

  if (existing) {
    if (
      enforceSelfProtection &&
      existing.authSubject === actor.authSubject &&
      (!args.active || args.role !== "owner")
    ) {
      throw new Error("Owner cannot deactivate or demote their own account.");
    }

    await ctx.db.patch(existing._id, {
      email,
      role: args.role,
      active: args.active,
    });

    await recordAuditEvent(ctx, {
      actorId: actor.authSubject,
      actorEmail: actor.email,
      action: "admin.updated",
      entityType: "admins",
      entityId: existing._id,
      summary: `${email} (${args.role}, active=${args.active})`,
    });

    return existing._id;
  }

  const id = await ctx.db.insert("admins", {
    authSubject: subject,
    email,
    role: args.role,
    active: args.active,
    createdAt: Date.now(),
  });

  await recordAuditEvent(ctx, {
    actorId: actor.authSubject,
    actorEmail: actor.email,
    action: "admin.created",
    entityType: "admins",
    entityId: id,
    summary: `${email} (${args.role})`,
  });

  return id;
}

/**
 * Owner-only mutation to add or update an administrator record.
 * Public self-registration is strictly disallowed.
 */
export const upsertAdmin = mutation({
  args: {
    authSubject: v.string(),
    email: v.string(),
    role: adminRoleValidator,
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireAdmin(ctx, ["owner"]);
    return await upsertAdminRecord(ctx, actor, args, true);
  },
});

/**
 * Internal-only CLI helper to authorize or update an administrator account.
 */
export const upsertAdminCli = internalMutation({
  args: {
    authSubject: v.string(),
    email: v.string(),
    role: adminRoleValidator,
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await upsertAdminRecord(
      ctx,
      { authSubject: args.authSubject, email: args.email },
      args,
      false
    );
  },
});
