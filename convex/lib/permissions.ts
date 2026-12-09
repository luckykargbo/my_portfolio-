export type AdminRole = "owner" | "editor";

export interface AdminRecordLike {
  authSubject: string;
  email: string;
  role: AdminRole;
  active: boolean;
}

/**
 * Pure role & active-status check used by Convex server guards and unit tests.
 */
export function assertAuthorizedAdmin(
  identitySubject: string | null | undefined,
  admin: AdminRecordLike | null | undefined,
  allowedRoles: readonly AdminRole[] = ["owner", "editor"]
): AdminRecordLike {
  if (!identitySubject) {
    throw new Error("Unauthorized: valid authentication identity is required.");
  }

  if (!admin || !admin.active) {
    throw new Error("Forbidden: active administrator record is required.");
  }

  if (admin.authSubject !== identitySubject) {
    throw new Error("Forbidden: identity subject mismatch.");
  }

  if (!allowedRoles.includes(admin.role)) {
    throw new Error("Forbidden: insufficient administrator role.");
  }

  return admin;
}
