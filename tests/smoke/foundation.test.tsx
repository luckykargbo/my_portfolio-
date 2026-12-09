import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SiteHeader } from "@/components/navigation/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { INITIAL_DISCIPLINES, INITIAL_TECHNOLOGIES, SITE_CONFIG } from "@/config/site";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("Phase 1 Foundation", () => {
  it("configures the six required disciplines and baseline technologies", () => {
    expect(INITIAL_DISCIPLINES).toHaveLength(6);
    expect(INITIAL_DISCIPLINES.map((d) => d.name)).toEqual([
      "Software Engineering",
      "Mobile Development",
      "Cybersecurity",
      "Data Analytics",
      "UI/UX Design",
      "Media Management",
    ]);
    expect(INITIAL_TECHNOLOGIES.length).toBeGreaterThanOrEqual(15);
  });

  it("renders primary navigation links and toggles mobile menu accessibly", () => {
    render(<SiteHeader />);

    for (const item of SITE_CONFIG.primaryNav) {
      expect(screen.getByRole("link", { name: item.label })).toBeInTheDocument();
    }

    const toggleButton = screen.getByRole("button", {
      name: /open navigation menu/i,
    });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggleButton);
    expect(
      screen.getByRole("button", { name: /close navigation menu/i })
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: /mobile navigation/i })
    ).toBeInTheDocument();
  });

  it("renders footer with confirmed university and Vektolux identity notes", () => {
    render(<SiteFooter />);

    expect(
      screen.getByText(SITE_CONFIG.universitySummary)
    ).toBeInTheDocument();
    expect(
      screen.getByText(SITE_CONFIG.flagshipProjectSummary)
    ).toBeInTheDocument();
  });
});
