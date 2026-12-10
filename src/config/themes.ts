export type ThemeCategory =
  | "editorial"
  | "christmas"
  | "easter"
  | "eid"
  | "cultural";

export type FrameStyle =
  | "none"
  | "editorial-border"
  | "festive-ribbon"
  | "crescent-gold"
  | "spring-pastel"
  | "double-frame";

export interface ThemeColors {
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentSoft: string;
  border: string;
}

export type LayoutMode = "editorial" | "agentic-dark" | "magazine-cutout";

export type ThunderFigureMode = "auto" | "skull" | "robot" | "hacker";

export interface ThunderEffectsConfig {
  enabled: boolean;
  globalSparks: boolean;
  figureMode: ThunderFigureMode;
}

export const DEFAULT_THUNDER_EFFECTS: ThunderEffectsConfig = {
  enabled: true,
  globalSparks: true,
  figureMode: "auto",
};

export interface WebsiteThemeConfig {
  id: string;
  name: string;
  category: ThemeCategory;
  frameStyle: FrameStyle;
  layoutMode?: LayoutMode;
  glassMode?: boolean;
  occasionBanner?: string;
  colors: ThemeColors;
  thunderEffects?: ThunderEffectsConfig;
}

export const FRAME_STYLE_LABELS: Record<FrameStyle, string> = {
  none: "Clean Canvas (No Frame)",
  "editorial-border": "Editorial Accent Top Bar",
  "festive-ribbon": "Festive Holiday Ribbon Frame",
  "crescent-gold": "Celebration Gold & Emerald Border",
  "spring-pastel": "Spring Bloom Soft Frame",
  "double-frame": "Classic Double Studio Border",
};

export const DEFAULT_THEME: WebsiteThemeConfig = {
  id: "editorial-blue",
  name: "Editorial Studio Blue (Default)",
  category: "editorial",
  frameStyle: "none",
  layoutMode: "editorial",
  occasionBanner: "",
  colors: {
    canvas: "#FFFFFF",
    surface: "#F6F8FB",
    ink: "#172033",
    muted: "#657187",
    accent: "#3478F6",
    accentSoft: "#EAF1FF",
    border: "#E3E8EF",
  },
  thunderEffects: DEFAULT_THUNDER_EFFECTS,
};

export const AGENTIC_VIRAL_DARK_THEME: WebsiteThemeConfig = {
  id: "agentic-viral-dark",
  name: "Agentic Build · Viral Dark Studio",
  category: "editorial",
  frameStyle: "none",
  layoutMode: "agentic-dark",
  occasionBanner: "",
  colors: {
    canvas: "#08080A",
    surface: "#111116",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    accent: "#FF2D2D",
    accentSoft: "#2A1215",
    border: "#23232C",
  },
  thunderEffects: {
    enabled: true,
    globalSparks: true,
    figureMode: "auto",
  },
};

export const HACKER_TERMINAL_THEME: WebsiteThemeConfig = {
  id: "hacker-terminal-studio",
  name: "Cyber Hacker Terminal (Matrix Green)",
  category: "editorial",
  frameStyle: "editorial-border",
  layoutMode: "agentic-dark",
  occasionBanner: "ROOT@PORTFOLIO:~# SECURE_TERMINAL_ONLINE",
  colors: {
    canvas: "#040A06",
    surface: "#0A140E",
    ink: "#ECFDF5",
    muted: "#6EE7B7",
    accent: "#10B981",
    accentSoft: "#064E3B",
    border: "#14532D",
  },
  thunderEffects: {
    enabled: true,
    globalSparks: true,
    figureMode: "hacker",
  },
};

export const FROSTED_GLASS_THEME: WebsiteThemeConfig = {
  id: "frosted-glass-studio",
  name: "Frosted Glassmorphic Studio",
  category: "editorial",
  frameStyle: "editorial-border",
  layoutMode: "editorial",
  glassMode: true,
  occasionBanner: "",
  colors: {
    canvas: "#EEF4FF",
    surface: "#F8FAFF",
    ink: "#0F172A",
    muted: "#475569",
    accent: "#2563EB",
    accentSoft: "#DBEAFE",
    border: "#CBD5E1",
  },
  thunderEffects: {
    enabled: true,
    globalSparks: true,
    figureMode: "auto",
  },
};

export const MAGAZINE_CUTOUT_THEME: WebsiteThemeConfig = {
  id: "magazine-cutout-editorial",
  name: "Editorial Magazine · Cutout Over PORTFOLIO",
  category: "editorial",
  frameStyle: "editorial-border",
  layoutMode: "magazine-cutout",
  occasionBanner: "",
  colors: {
    canvas: "#F6EFE7",
    surface: "#EFE5D9",
    ink: "#2B1E14",
    muted: "#6B5748",
    accent: "#7C5233",
    accentSoft: "#EADBC8",
    border: "#DFCBB5",
  },
  thunderEffects: {
    enabled: false,
    globalSparks: false,
    figureMode: "auto",
  },
};

export const THEME_PRESETS: WebsiteThemeConfig[] = [
  MAGAZINE_CUTOUT_THEME,
  AGENTIC_VIRAL_DARK_THEME,
  HACKER_TERMINAL_THEME,
  FROSTED_GLASS_THEME,
  DEFAULT_THEME,
  {
    id: "cyber-thunder-hologram",
    name: "Cyber Thunder & Hologram 3D",
    category: "editorial",
    frameStyle: "editorial-border",
    occasionBanner: "Interactive Thunder & Hologram Mode",
    colors: {
      canvas: "#F8FBFF",
      surface: "#EFF6FF",
      ink: "#0F172A",
      muted: "#475569",
      accent: "#0284C7",
      accentSoft: "#E0F2FE",
      border: "#CBD5E1",
    },
    thunderEffects: {
      enabled: true,
      globalSparks: true,
      figureMode: "auto",
    },
  },
  {
    id: "clean-minimal-no-fx",
    name: "Clean Editorial (No Thunder FX)",
    category: "editorial",
    frameStyle: "none",
    occasionBanner: "",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F6F8FB",
      ink: "#172033",
      muted: "#657187",
      accent: "#3478F6",
      accentSoft: "#EAF1FF",
      border: "#E3E8EF",
    },
    thunderEffects: {
      enabled: false,
      globalSparks: false,
      figureMode: "auto",
    },
  },
  // Christmas & Winter Templates
  {
    id: "christmas-classic",
    name: "Christmas Classic (Pine & Cranberry)",
    category: "christmas",
    frameStyle: "festive-ribbon",
    occasionBanner: "Season's Greetings · Merry Christmas",
    colors: {
      canvas: "#FFFDF9",
      surface: "#F5F8F4",
      ink: "#16261E",
      muted: "#53665C",
      accent: "#B91C1C",
      accentSoft: "#FEE2E2",
      border: "#DCE5DD",
    },
  },
  {
    id: "christmas-evergreen",
    name: "Christmas Evergreen & Gold",
    category: "christmas",
    frameStyle: "double-frame",
    occasionBanner: "Warm Wishes · Christmas Edition",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F3F7F4",
      ink: "#12261B",
      muted: "#4F6458",
      accent: "#15803D",
      accentSoft: "#DCFCE7",
      border: "#D3E3D8",
    },
  },
  {
    id: "christmas-winter-frost",
    name: "Winter Frost & Ice Blue",
    category: "christmas",
    frameStyle: "editorial-border",
    occasionBanner: "Winter Holidays",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F2F7FC",
      ink: "#132238",
      muted: "#586B82",
      accent: "#0284C7",
      accentSoft: "#E0F2FE",
      border: "#DAE7F3",
    },
  },
  // Easter & Spring Templates
  {
    id: "easter-spring-bloom",
    name: "Easter Spring Bloom",
    category: "easter",
    frameStyle: "spring-pastel",
    occasionBanner: "Happy Easter · Spring Renewal",
    colors: {
      canvas: "#FFFDFB",
      surface: "#F8F5FC",
      ink: "#231B33",
      muted: "#6A5F80",
      accent: "#7C3AED",
      accentSoft: "#EDE9FE",
      border: "#E7DFF2",
    },
  },
  {
    id: "easter-meadow-sage",
    name: "Easter Meadow & Sunlit Cream",
    category: "easter",
    frameStyle: "spring-pastel",
    occasionBanner: "Happy Easter",
    colors: {
      canvas: "#FFFEFA",
      surface: "#F4F8F2",
      ink: "#1B2920",
      muted: "#5E6E64",
      accent: "#16A34A",
      accentSoft: "#DCFCE7",
      border: "#DCE8DD",
    },
  },
  // Eid / Muslim Day Templates
  {
    id: "eid-emerald-gold",
    name: "Muslim Day / Eid Emerald & Gold",
    category: "eid",
    frameStyle: "crescent-gold",
    occasionBanner: "Eid Mubarak · Blessed Celebration",
    colors: {
      canvas: "#FFFDF7",
      surface: "#F3F8F5",
      ink: "#122921",
      muted: "#516B62",
      accent: "#047857",
      accentSoft: "#D1FAE5",
      border: "#D8E7DF",
    },
  },
  {
    id: "eid-amber-crescent",
    name: "Muslim Day / Warm Gold & Ivory",
    category: "eid",
    frameStyle: "crescent-gold",
    occasionBanner: "Eid Mubarak",
    colors: {
      canvas: "#FFFDF8",
      surface: "#FAF5EB",
      ink: "#292014",
      muted: "#6F6250",
      accent: "#B45309",
      accentSoft: "#FEF3C7",
      border: "#EAE0CE",
    },
  },
  {
    id: "eid-teal-horizon",
    name: "Muslim Day / Teal Crescent",
    category: "eid",
    frameStyle: "double-frame",
    occasionBanner: "Peace & Blessings",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F1F9F8",
      ink: "#112829",
      muted: "#516D6E",
      accent: "#0F766E",
      accentSoft: "#CCFBF1",
      border: "#D5EAE8",
    },
  },
  // Cultural & Academic Milestones
  {
    id: "cultural-sierra-leone",
    name: "Sierra Leone Pride (Green · White · Blue)",
    category: "cultural",
    frameStyle: "editorial-border",
    occasionBanner: "Sierra Leone Independence & Heritage",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F3F8F5",
      ink: "#13261E",
      muted: "#54695E",
      accent: "#0072C6",
      accentSoft: "#E0F1FE",
      border: "#D8E5DD",
    },
  },
  {
    id: "cultural-new-year",
    name: "New Year Champagne & Navy",
    category: "cultural",
    frameStyle: "double-frame",
    occasionBanner: "Happy New Year",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F8F7F3",
      ink: "#161E2E",
      muted: "#61697A",
      accent: "#A16207",
      accentSoft: "#FEF9C3",
      border: "#E6E1D3",
    },
  },
  {
    id: "cultural-limkokwing",
    name: "University Showcase (Charcoal & Cobalt)",
    category: "cultural",
    frameStyle: "editorial-border",
    occasionBanner: "Innovation & Engineering Showcase",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F4F6FA",
      ink: "#111827",
      muted: "#5B6475",
      accent: "#2563EB",
      accentSoft: "#DBEAFE",
      border: "#DFE4EE",
    },
  },
  // Core Editorial Color Palettes
  {
    id: "editorial-indigo",
    name: "Royal Indigo Studio",
    category: "editorial",
    frameStyle: "editorial-border",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F5F6FC",
      ink: "#191B33",
      muted: "#5F6380",
      accent: "#4F46E5",
      accentSoft: "#E0E7FF",
      border: "#E0E3F0",
    },
  },
  {
    id: "editorial-ocean",
    name: "Ocean Cyan Studio",
    category: "editorial",
    frameStyle: "none",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F2F9FB",
      ink: "#132630",
      muted: "#556C78",
      accent: "#0891B2",
      accentSoft: "#CFFAFE",
      border: "#D8EBEF",
    },
  },
  {
    id: "editorial-terracotta",
    name: "Warm Terracotta Paper",
    category: "editorial",
    frameStyle: "double-frame",
    colors: {
      canvas: "#FFFDFB",
      surface: "#FAF4F0",
      ink: "#2B1B17",
      muted: "#725C56",
      accent: "#C2410C",
      accentSoft: "#FFEDD5",
      border: "#EDE0D8",
    },
  },
  {
    id: "editorial-rose",
    name: "Crimson & Rose Editorial",
    category: "editorial",
    frameStyle: "editorial-border",
    colors: {
      canvas: "#FFFFFF",
      surface: "#FCF4F6",
      ink: "#2B1720",
      muted: "#745A65",
      accent: "#E11D48",
      accentSoft: "#FFE4E6",
      border: "#F0DCE2",
    },
  },
  {
    id: "editorial-graphite",
    name: "Minimal Monochrome Slate",
    category: "editorial",
    frameStyle: "double-frame",
    colors: {
      canvas: "#FFFFFF",
      surface: "#F5F6F8",
      ink: "#111418",
      muted: "#5D6470",
      accent: "#1F2937",
      accentSoft: "#E5E7EB",
      border: "#E1E4E8",
    },
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Generates harmonious light-mode surface, soft-accent, and border colors
 * from any chosen 6-digit hex accent color so the owner can create unlimited
 * readable color combinations.
 */
export function generateHarmonyFromAccent(
  accentHex: string,
  warmCanvas = false
): ThemeColors {
  const normalized = /^#[0-9a-fA-F]{6}$/.test(accentHex)
    ? accentHex.toUpperCase()
    : "#3478F6";
  const [r, g, b] = hexToRgb(normalized);

  const mixWithWhite = (ratio: number) =>
    rgbToHex(
      255 - (255 - r) * ratio,
      255 - (255 - g) * ratio,
      255 - (255 - b) * ratio
    );

  return {
    canvas: warmCanvas ? "#FFFDF9" : "#FFFFFF",
    surface: mixWithWhite(0.05),
    ink: "#172033",
    muted: "#5E6B80",
    accent: normalized,
    accentSoft: mixWithWhite(0.14),
    border: mixWithWhite(0.16),
  };
}
