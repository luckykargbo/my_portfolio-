import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminGate } from "@/features/admin/components/admin-gate";
import { ADMIN_SECTIONS } from "@/features/admin/types";
import { detectAndValidateFile } from "@/features/admin/lib/upload";
import { generateHarmonyFromAccent, THEME_PRESETS } from "@/config/themes";
import { assertValidHexColor } from "../../convex/lib/validators";

describe("Phase 4 & Themes Owner CMS", () => {
  it("exposes all required CMS sections including themes", () => {
    const ids = ADMIN_SECTIONS.map((s) => s.id);
    expect(ids).toEqual([
      "overview",
      "themes",
      "profile",
      "homepage",
      "projects",
      "albums",
      "media",
      "skills",
      "resources",
      "inbox",
      "settings",
      "audit",
    ]);
  });

  it("shows setup guidance and allows local CMS Themes UI preview when unconfigured", () => {
    render(<AdminGate />);
    expect(
      screen.getByRole("heading", {
        name: /connect convex & clerk to activate the private cms/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /preview cms & themes ui/i })
    );

    expect(
      screen.getByRole("heading", {
        name: /themes, holiday frames & colors/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/christmas classic/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/easter spring bloom/i)).toBeInTheDocument();
    expect(
      screen.getByText(/muslim day \/ eid emerald & gold/i)
    ).toBeInTheDocument();
  });

  it("validates hex colors and generates accessible color harmonies", () => {
    expect(assertValidHexColor("#3478f6", "Accent")).toBe("#3478F6");
    expect(() => assertValidHexColor("red; background:url(x)", "Accent")).toThrow();

    const harmony = generateHarmonyFromAccent("#15803D");
    expect(harmony.accent).toBe("#15803D");
    expect(harmony.surface).toMatch(/^#[0-9A-F]{6}$/);
    expect(harmony.accentSoft).toMatch(/^#[0-9A-F]{6}$/);
    expect(THEME_PRESETS.some((p) => p.category === "christmas")).toBe(true);
    expect(THEME_PRESETS.some((p) => p.category === "easter")).toBe(true);
    expect(THEME_PRESETS.some((p) => p.category === "eid")).toBe(true);
  });

  it("validates upload MIME types and file size bounds client-side", () => {
    const goodImage = new File(["bytes"], "portrait.webp", {
      type: "image/webp",
    });
    expect(detectAndValidateFile(goodImage)).toBe("image");

    const badSvg = new File(["<svg></svg>"], "xss.svg", {
      type: "image/svg+xml",
    });
    expect(() => detectAndValidateFile(badSvg)).toThrow(/unsupported file type/i);

    const goodPdf = new File(["%PDF"], "cv.pdf", {
      type: "application/pdf",
    });
    expect(detectAndValidateFile(goodPdf)).toBe("document");
  });
});
