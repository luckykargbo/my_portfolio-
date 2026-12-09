import { create } from "zustand";
import type { DisciplineSlug } from "@/types/portfolio";
import {
  OVERVIEW_CAMERA_POSITION,
  OVERVIEW_CAMERA_TARGET,
  STUDIO_NODE_POSES,
} from "@/three/nodes/discipline-layout";

export type StudioQualityMode = "high" | "mobile";
export type HoverTarget = DisciplineSlug | "center" | null;

export interface StudioState {
  selectedDiscipline: DisciplineSlug | null;
  hoveredTarget: HoverTarget;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  isTransitioning: boolean;
  qualityMode: StudioQualityMode;
  reducedMotion: boolean;
  selectDiscipline: (slug: DisciplineSlug) => void;
  hoverTarget: (target: HoverTarget) => void;
  resetOverview: () => void;
  setTransitioning: (value: boolean) => void;
  setQualityMode: (mode: StudioQualityMode) => void;
  setReducedMotion: (reduced: boolean) => void;
}

/**
 * Zustand state store coordinating the 3D Digital Studio camera presets,
 * active discipline selection, hover accents, quality tier, and reduced motion.
 */
export const useStudioStore = create<StudioState>((set) => ({
  selectedDiscipline: null,
  hoveredTarget: null,
  cameraPosition: OVERVIEW_CAMERA_POSITION,
  cameraTarget: OVERVIEW_CAMERA_TARGET,
  isTransitioning: false,
  qualityMode: "high",
  reducedMotion: false,

  selectDiscipline: (slug) => {
    const pose = STUDIO_NODE_POSES[slug];
    set({
      selectedDiscipline: slug,
      cameraPosition: pose.cameraPosition,
      cameraTarget: pose.position,
      isTransitioning: true,
    });
  },

  hoverTarget: (target) => set({ hoveredTarget: target }),

  resetOverview: () =>
    set({
      selectedDiscipline: null,
      cameraPosition: OVERVIEW_CAMERA_POSITION,
      cameraTarget: OVERVIEW_CAMERA_TARGET,
      isTransitioning: true,
    }),

  setTransitioning: (value) => set({ isTransitioning: value }),
  setQualityMode: (mode) => set({ qualityMode: mode }),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
}));
