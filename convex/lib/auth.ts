import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";
import { assertAuthorizedAdmin, type AdminRole } from "./permissions";

export type CtxWithAuth = QueryCtx | MutationCtx;

/**
 * Returns the active admin record for the current authenticated Clerk/Convex user,
 * or null if unauthenticated or not on the allowlist.
 */
export async function getAuthenticatedAdmin(
  ctx: CtxWithAuth
): Promise<Doc<"admins"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  const admin = await ctx.db
    .query("admins")
    .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
    .unique();

  if (!admin || !admin.active) return null;
  return admin;
}

/**
 * Enforces server-side authentication and role authorization inside Convex.
 * Throws immediately for unauthenticated, inactive, or unauthorized callers.
 */
export async function requireAdmin(
  ctx: CtxWithAuth,
  allowedRoles: readonly AdminRole[] = ["owner", "editor"]
): Promise<Doc<"admins">> {
  const identity = await ctx.auth.getUserIdentity();
  const subject = identity?.subject ?? null;

  const admin = subject
    ? await ctx.db
        .query("admins")
        .withIndex("by_auth_subject", (q) => q.eq("authSubject", subject))
        .unique()
    : null;

  assertAuthorizedAdmin(subject, admin, allowedRoles);
  return admin!;
}
