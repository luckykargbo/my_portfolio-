import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProjectsView } from "@/features/projects/projects-view";
import { AlbumDetailView } from "@/features/gallery/album-detail-view";
import { ContactView } from "@/features/contact/contact-view";
import { HomeView } from "@/features/home/home-view";
import type { AlbumSummary } from "@/types/portfolio";

describe("Phase 2 Public Website Shell", () => {
  beforeEach(() => {
    // IntersectionObserver stub for Framer Motion whileInView in jsdom
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver;
  });

  it("presents Vektolux as flagship project rather than site identity on Home", () => {
    render(<HomeView />);
    expect(
      screen.getByRole("heading", {
        name: /engineering reliable web, mobile, and human-centered digital systems/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Vektolux" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore my work/i })
    ).toHaveAttribute("href", "/projects");
  });

  it("filters projects by project type", () => {
    render(<ProjectsView />);
    expect(screen.getByText("Vektolux")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Flagship" }));
    expect(screen.getByText("Vektolux")).toBeInTheDocument();
    expect(
      screen.queryByText(/Independent Web & API Build/i)
    ).not.toBeInTheDocument();
  });

  it("opens and navigates gallery lightbox via clicks and Escape key", () => {
    const album: AlbumSummary = {
      slug: "test-album",
      title: "Test Album",
      description: "Test album description",
      categoryLabel: "Portraits",
      status: "published",
      sortOrder: 1,
      items: [
        {
          id: "item-1",
          title: "Frame One",
          mediaType: "image",
          altText: "Alt one",
          caption: "Caption one",
          slotLabel: "Slot 1",
        },
        {
          id: "item-2",
          title: "Frame Two",
          mediaType: "image",
          altText: "Alt two",
          caption: "Caption two",
          slotLabel: "Slot 2",
        },
      ],
    };

    render(<AlbumDetailView album={album} />);
    fireEvent.click(
      screen.getByRole("button", { name: /open frame one in lightbox/i })
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("1 of 2")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 of 2")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("validates contact form fields before accepting submission", () => {
    render(<ContactView />);
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(
      screen.getByText(/please enter your name/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/please enter a valid email address/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Alex Rivera" },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/subject/i), {
      target: { value: "Collaboration inquiry" },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "Interested in discussing a software engineering build." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send message/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/validation passed/i);
  });
});
