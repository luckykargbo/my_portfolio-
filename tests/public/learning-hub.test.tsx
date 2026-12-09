import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LearningView } from "@/features/learning/learning-view";
import { ResourceDetailView } from "@/features/learning/resource-detail-view";
import { SEED_LEARNING_RESOURCES } from "@/data/portfolio-seed";

describe("Phase 7 Optional Learning Hub", () => {
  it("filters resources by category, tag chip, and search query", () => {
    render(<LearningView resources={SEED_LEARNING_RESOURCES} />);

    expect(
      screen.getByText(/structuring a modular next.js/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/cross-platform mobile ui checklist/i)
    ).toBeInTheDocument();

    // Filter by category pill
    fireEvent.click(screen.getByRole("button", { name: "Mobile" }));
    expect(
      screen.queryByText(/structuring a modular next.js/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/cross-platform mobile ui checklist/i)
    ).toBeInTheDocument();

    // Reset category and test tag chip
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    fireEvent.click(screen.getByRole("button", { name: "#Convex" }));
    expect(
      screen.getByText(/structuring a modular next.js/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/cross-platform mobile ui checklist/i)
    ).not.toBeInTheDocument();

    // Clear tag and test search box
    fireEvent.click(screen.getByRole("button", { name: "#Convex" }));
    fireEvent.change(screen.getByLabelText(/search learning resources/i), {
      target: { value: "Flutter" },
    });
    expect(
      screen.getByText(/cross-platform mobile ui checklist/i)
    ).toBeInTheDocument();
  });

  it("hides learning content cleanly when disabled in Website Settings", () => {
    render(
      <LearningView
        resources={SEED_LEARNING_RESOURCES}
        learningEnabled={false}
      />
    );

    expect(
      screen.getByRole("heading", { name: /learning hub is currently hidden/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/structuring a modular next.js/i)
    ).not.toBeInTheDocument();
  });

  it("renders resource detail article paragraphs and tags", () => {
    const resource = SEED_LEARNING_RESOURCES[0]!;
    render(<ResourceDetailView resource={resource} />);

    expect(
      screen.getByRole("heading", { name: resource.title })
    ).toBeInTheDocument();
    expect(screen.getByText("#Convex")).toBeInTheDocument();
    expect(
      screen.getByText(/optional learning hub allows you to publish/i)
    ).toBeInTheDocument();
  });
});
