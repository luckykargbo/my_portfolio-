import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  extractSocialLinks,
  formatWhatsappHref,
} from "@/features/shared/public-helpers";
import { ContactView } from "@/features/contact/contact-view";
import { HomeView } from "@/features/home/home-view";

describe("Phase 5 Dynamic Content Integration", () => {
  beforeEach(() => {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver;
  });

  it("parses public siteSettings into social links and feature flags", () => {
    const parsed = extractSocialLinks([
      {
        key: "social_github",
        valueType: "url",
        stringValue: "https://github.com/example",
      },
      {
        key: "feature_learning_hub",
        valueType: "boolean",
        booleanValue: false,
      },
    ]);

    expect(parsed.socials.github).toBe("https://github.com/example");
    expect(parsed.learningEnabled).toBe(false);
    expect(formatWhatsappHref("+232 76 123 456")).toBe("https://wa.me/23276123456");
  });

  it("submits validated contact data to Convex callback", async () => {
    const onSubmitMessage = vi.fn().mockResolvedValue(undefined);
    render(
      <ContactView
        publicEmail="owner@example.com"
        onSubmitMessage={onSubmitMessage}
      />
    );

    expect(screen.getByRole("link", { name: "owner@example.com" })).toHaveAttribute(
      "href",
      "mailto:owner@example.com"
    );

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Samira Koroma" },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "samira@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), {
      target: { value: "Software collaboration" },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "Would love to collaborate on a mobile application build." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(onSubmitMessage).toHaveBeenCalledWith({
        name: "Samira Koroma",
        email: "samira@example.com",
        subject: "Software collaboration",
        message: "Would love to collaborate on a mobile application build.",
        honeypot: undefined,
      });
    });

    expect(screen.getByRole("status")).toHaveTextContent(/delivered securely/i);
  });

  it("respects CMS sectionVisibility toggles on HomeView", () => {
    render(
      <HomeView
        data={{
          ownerDisplayName: "Confirmed Owner",
          headline: "Custom CMS Headline",
          sectionVisibility: {
            showFeaturedProjects: false,
            showDisciplines: false,
            showTechnologies: false,
            showGalleryPreview: false,
            showAboutPreview: false,
          },
        }}
      />
    );

    expect(screen.getByText("Custom CMS Headline")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /featured projects & case studies/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /six professional disciplines/i })
    ).not.toBeInTheDocument();
  });
});
