import { describe, it, expect } from "vitest";
import { assertAuthorizedAdmin } from "../../convex/lib/permissions";
import {
  assertNonEmptyText,
  assertSafeUrl,
  assertValidEmail,
  assertValidMediaMetadata,
  assertValidSlug,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
} from "../../convex/lib/validators";

describe("Phase 3 Convex Authorization & Validators", () => {
  it("rejects unauthenticated, inactive, mismatched, or under-privileged admin access", () => {
    expect(() =>
      assertAuthorizedAdmin(null, {
        authSubject: "user_1",
        email: "owner@example.com",
        role: "owner",
        active: true,
      })
    ).toThrow(/unauthorized/i);

    expect(() =>
      assertAuthorizedAdmin("user_1", {
        authSubject: "user_1",
        email: "owner@example.com",
        role: "owner",
        active: false,
      })
    ).toThrow(/forbidden/i);

    expect(() =>
      assertAuthorizedAdmin("user_other", {
        authSubject: "user_1",
        email: "owner@example.com",
        role: "owner",
        active: true,
      })
    ).toThrow(/forbidden/i);

    expect(() =>
      assertAuthorizedAdmin(
        "user_editor",
        {
          authSubject: "user_editor",
          email: "editor@example.com",
          role: "editor",
          active: true,
        },
        ["owner"]
      )
    ).toThrow(/insufficient administrator role/i);

    const allowed = assertAuthorizedAdmin("user_owner", {
      authSubject: "user_owner",
      email: "owner@example.com",
      role: "owner",
      active: true,
    });
    expect(allowed.role).toBe("owner");
  });

  it("enforces valid slugs and safe URLs", () => {
    expect(assertValidSlug(" Vektolux-App ")).toBe("vektolux-app");
    expect(() => assertValidSlug("bad slug!")).toThrow();
    expect(() => assertValidSlug("a")).toThrow();

    expect(assertSafeUrl("https://example.com/demo")).toBe(
      "https://example.com/demo"
    );
    expect(assertSafeUrl("/projects", true)).toBe("/projects");
    expect(() => assertSafeUrl("javascript:alert(1)", true)).toThrow();
    expect(() => assertSafeUrl("//evil.example.com", true)).toThrow();
  });

  it("validates email, text bounds, and media file metadata", () => {
    expect(assertValidEmail(" Owner@Example.COM ")).toBe("owner@example.com");
    expect(() => assertValidEmail("not-an-email")).toThrow();

    expect(assertNonEmptyText("  Vektolux  ", "Title", 2, 50)).toBe("Vektolux");
    expect(() => assertNonEmptyText(" ", "Title", 2, 50)).toThrow();

    expect(() =>
      assertValidMediaMetadata("image", "image/webp", 2048)
    ).not.toThrow();
    expect(() =>
      assertValidMediaMetadata("image", "image/svg+xml", 2048)
    ).toThrow(/unsupported image format/i);
    expect(() =>
      assertValidMediaMetadata("image", "image/jpeg", MAX_IMAGE_BYTES + 1)
    ).toThrow(/10 mb/i);
    expect(() =>
      assertValidMediaMetadata("video", "video/mp4", MAX_VIDEO_BYTES + 1)
    ).toThrow(/50 mb/i);
    expect(() =>
      assertValidMediaMetadata("document", "application/pdf", 1024)
    ).not.toThrow();
  });
});
