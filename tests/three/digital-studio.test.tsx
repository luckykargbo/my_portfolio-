import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { INITIAL_DISCIPLINES } from "@/config/site";
import { SEED_PROJECTS } from "@/data/portfolio-seed";
import { useStudioStore } from "@/store/studio-store";
import {
  OVERVIEW_CAMERA_POSITION,
  STUDIO_NODE_LIST,
} from "@/three/nodes/discipline-layout";
import { DigitalStudioSection } from "@/three/scenes/digital-studio-section";

describe("Phase 6 3D Digital Studio", () => {
  beforeEach(() => {
    useStudioStore.setState({
      selectedDiscipline: null,
      hoveredTarget: null,
      cameraPosition: OVERVIEW_CAMERA_POSITION,
      cameraTarget: [0, 0, 0],
      isTransitioning: false,
      qualityMode: "high",
      reducedMotion: false,
    });

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: () => ({
        matches: false,
        media: "(prefers-reduced-motion: reduce)",
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    });
  });

  it("defines spatial poses for all six disciplines", () => {
    expect(STUDIO_NODE_LIST).toHaveLength(6);
    expect(STUDIO_NODE_LIST.map((n) => n.slug)).toEqual([
      "software-engineering",
      "mobile-development",
      "cybersecurity",
      "data-analytics",
      "ui-ux-design",
      "media-management",
    ]);
  });

  it("updates Zustand camera, hover, quality, and reduced-motion states", () => {
    const store = useStudioStore.getState();
    store.hoverTarget("center");
    expect(useStudioStore.getState().hoveredTarget).toBe("center");

    store.selectDiscipline("cybersecurity");
    expect(useStudioStore.getState().selectedDiscipline).toBe("cybersecurity");
    expect(useStudioStore.getState().isTransitioning).toBe(true);

    store.setQualityMode("mobile");
    store.setReducedMotion(true);
    expect(useStudioStore.getState().qualityMode).toBe("mobile");
    expect(useStudioStore.getState().reducedMotion).toBe(true);

    store.resetOverview();
    expect(useStudioStore.getState().selectedDiscipline).toBeNull();
    expect(useStudioStore.getState().cameraPosition).toEqual(
      OVERVIEW_CAMERA_POSITION
    );
  });

  it("renders accessible HTML fallback without WebGL and handles selection + Escape", () => {
    render(
      <DigitalStudioSection
        disciplines={INITIAL_DISCIPLINES}
        projects={SEED_PROJECTS}
      />
    );

    expect(screen.getByText(/html accessible mode/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /select a discipline node/i })
    ).toBeInTheDocument();

    const mobileButtons = screen.getAllByRole("button", {
      name: /mobile development/i,
    });
    fireEvent.click(mobileButtons[0]!);

    expect(
      screen.getByRole("heading", { name: "Mobile Development" })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.getByRole("heading", { name: /select a discipline node/i })
    ).toBeInTheDocument();
  });
});
