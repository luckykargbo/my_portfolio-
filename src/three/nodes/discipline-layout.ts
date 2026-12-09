import type { DisciplineSlug } from "@/types/portfolio";

export interface StudioNodePose {
  slug: DisciplineSlug;
  label: string;
  position: [number, number, number];
  cameraPosition: [number, number, number];
  accentHex: string;
  geometryType: "octahedron" | "slab" | "shield" | "bars" | "torus" | "lens";
}

export const OVERVIEW_CAMERA_POSITION: [number, number, number] = [0, 1.2, 8.2];
export const OVERVIEW_CAMERA_TARGET: [number, number, number] = [0, 0, 0];

/**
 * Bounded 3D spatial coordinates and predefined camera poses for the six
 * professional disciplines. Kept cohesive on a light editorial studio canvas.
 */
export const STUDIO_NODE_POSES: Record<DisciplineSlug, StudioNodePose> = {
  "software-engineering": {
    slug: "software-engineering",
    label: "Software Engineering",
    position: [-3.1, 0.85, 0.3],
    cameraPosition: [-2.1, 1.1, 4.6],
    accentHex: "#3478F6",
    geometryType: "octahedron",
  },
  "mobile-development": {
    slug: "mobile-development",
    label: "Mobile Development",
    position: [-1.85, -0.75, 1.1],
    cameraPosition: [-1.2, -0.2, 5.0],
    accentHex: "#2563EB",
    geometryType: "slab",
  },
  cybersecurity: {
    slug: "cybersecurity",
    label: "Cybersecurity",
    position: [0, 1.35, -0.5],
    cameraPosition: [0, 1.45, 4.2],
    accentHex: "#1D4ED8",
    geometryType: "shield",
  },
  "data-analytics": {
    slug: "data-analytics",
    label: "Data Analytics",
    position: [1.85, -0.75, 1.1],
    cameraPosition: [1.2, -0.2, 5.0],
    accentHex: "#0EA5E9",
    geometryType: "bars",
  },
  "ui-ux-design": {
    slug: "ui-ux-design",
    label: "UI/UX Design",
    position: [3.1, 0.85, 0.3],
    cameraPosition: [2.1, 1.1, 4.6],
    accentHex: "#3B82F6",
    geometryType: "torus",
  },
  "media-management": {
    slug: "media-management",
    label: "Media Management",
    position: [0, -1.25, 0.3],
    cameraPosition: [0, -0.55, 4.7],
    accentHex: "#6366F1",
    geometryType: "lens",
  },
};

export const STUDIO_NODE_LIST: StudioNodePose[] = Object.values(STUDIO_NODE_POSES);
