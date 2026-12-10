"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useQuery } from "convex/react";
import { Sparkles } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import {
  DEFAULT_THEME,
  DEFAULT_THUNDER_EFFECTS,
  type FrameStyle,
  type WebsiteThemeConfig,
} from "@/config/themes";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import {
  ChristmasCenterpiece,
  ChristmasSnowfall,
} from "@/components/effects/christmas-scene-overlay";

const ThemeConfigContext = createContext<WebsiteThemeConfig>(DEFAULT_THEME);

export type VisitorColorMode = "light" | "dark";

interface VisitorColorModeContextValue {
  colorMode: VisitorColorMode;
  toggleColorMode: () => void;
  glassMode: boolean;
  toggleGlassMode: () => void;
}

const VisitorColorModeContext = createContext<VisitorColorModeContextValue>({
  colorMode: "light",
  toggleColorMode: () => {},
  glassMode: false,
  toggleGlassMode: () => {},
});

export function useThemeConfig(): WebsiteThemeConfig {
  return useContext(ThemeConfigContext);
}

export function useVisitorColorMode(): VisitorColorModeContextValue {
  return useContext(VisitorColorModeContext);
}

const VISITOR_COLOR_MODE_KEY = "portfolio_visitor_color_mode";
const VISITOR_COLOR_THEME_SIG_KEY = "portfolio_visitor_color_theme_sig";
const VISITOR_GLASS_MODE_KEY = "portfolio_visitor_glass_mode";
const CACHED_LIVE_THEME_KEY = "portfolio_cached_live_theme";

function themeSignature(theme: WebsiteThemeConfig): string {
  return `${theme.id}:${theme.colors.canvas}:${theme.colors.accent}:${theme.layoutMode ?? "editorial"}`;
}

export function cacheLiveTheme(theme: WebsiteThemeConfig, resetVisitorOverrides = false) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHED_LIVE_THEME_KEY, JSON.stringify(theme));
    if (resetVisitorOverrides) {
      window.localStorage.removeItem(VISITOR_COLOR_MODE_KEY);
      window.localStorage.removeItem(VISITOR_COLOR_THEME_SIG_KEY);
      window.localStorage.removeItem(VISITOR_GLASS_MODE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function readCachedLiveTheme(): WebsiteThemeConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHED_LIVE_THEME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WebsiteThemeConfig>;
    if (!parsed.colors?.accent || !parsed.colors?.canvas) return null;
    return {
      ...DEFAULT_THEME,
      ...parsed,
      colors: {
        ...DEFAULT_THEME.colors,
        ...parsed.colors,
      },
      thunderEffects: parsed.thunderEffects
        ? {
            ...DEFAULT_THUNDER_EFFECTS,
            ...parsed.thunderEffects,
          }
        : DEFAULT_THUNDER_EFFECTS,
    };
  } catch {
    return null;
  }
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

const LOCAL_PREVIEW_STORAGE_KEY = "portfolio_local_theme_preview";
const LOCAL_PREVIEW_EVENT = "portfolio-theme-preview-changed";

export function parseThemeFromSettings(
  settings:
    | Array<{
        key: string;
        stringValue?: string;
      }>
    | undefined
): WebsiteThemeConfig | null {
  const row = settings?.find((s) => s.key === "theme_config");
  if (!row?.stringValue) return null;
  try {
    const parsed = JSON.parse(row.stringValue) as Partial<WebsiteThemeConfig>;
    if (!parsed.colors?.accent || !parsed.colors?.canvas) return null;
    return {
      ...DEFAULT_THEME,
      ...parsed,
      colors: {
        ...DEFAULT_THEME.colors,
        ...parsed.colors,
      },
      thunderEffects: parsed.thunderEffects
        ? {
            ...DEFAULT_THUNDER_EFFECTS,
            ...parsed.thunderEffects,
          }
        : DEFAULT_THUNDER_EFFECTS,
    };
  } catch {
    return null;
  }
}

export function setLocalPreviewTheme(theme: WebsiteThemeConfig | null) {
  if (typeof window === "undefined") return;
  if (theme) {
    window.localStorage.setItem(
      LOCAL_PREVIEW_STORAGE_KEY,
      JSON.stringify(theme)
    );
  } else {
    window.localStorage.removeItem(LOCAL_PREVIEW_STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent(LOCAL_PREVIEW_EVENT));
}

function readLocalPreviewTheme(): WebsiteThemeConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WebsiteThemeConfig>;
    if (!parsed.colors?.accent || !parsed.colors?.canvas) return null;
    return {
      ...DEFAULT_THEME,
      ...parsed,
      colors: {
        ...DEFAULT_THEME.colors,
        ...parsed.colors,
      },
      thunderEffects: parsed.thunderEffects
        ? {
            ...DEFAULT_THUNDER_EFFECTS,
            ...parsed.thunderEffects,
          }
        : DEFAULT_THUNDER_EFFECTS,
    };
  } catch {
    return null;
  }
}

const FRAME_CLASSES: Record<FrameStyle, string> = {
  none: "",
  "editorial-border": "border-t-4 border-accent",
  "festive-ribbon":
    "border-t-[6px] border-x-4 border-b-4 border-accent",
  "crescent-gold":
    "border-4 border-accent ring-2 ring-inset ring-amber-400/50",
  "spring-pastel":
    "border-4 border-accent-soft ring-2 ring-inset ring-accent/35",
  "double-frame":
    "border-[5px] border-double border-accent/65",
};

function ThemeCanvas({
  theme,
  children,
}: {
  theme: WebsiteThemeConfig;
  children: ReactNode;
}) {
  const currentSig = themeSignature(theme);
  const themeDefaultMode: VisitorColorMode = isDarkHex(theme.colors.canvas)
    ? "dark"
    : "light";
  const [overrideState, setOverrideState] = useState<{
    mode: VisitorColorMode;
    sig: string;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(VISITOR_COLOR_MODE_KEY);
    const savedSig = window.localStorage.getItem(VISITOR_COLOR_THEME_SIG_KEY) ?? "";
    if (saved === "dark" || saved === "light") {
      return { mode: saved, sig: savedSig };
    }
    return null;
  });
  const [overrideGlass, setOverrideGlass] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(VISITOR_GLASS_MODE_KEY);
    return saved === "true" ? true : saved === "false" ? false : null;
  });

  // Only honor a visitor dark/light override if it belongs to the currently active theme.
  // If the owner publishes a new theme or color, the owner's chosen color takes precedence immediately.
  const activeColorMode: VisitorColorMode =
    overrideState && overrideState.sig === currentSig
      ? overrideState.mode
      : themeDefaultMode;
  const activeGlassMode: boolean = overrideGlass ?? Boolean(theme.glassMode);

  const toggleColorMode = () => {
    const next: VisitorColorMode = activeColorMode === "dark" ? "light" : "dark";
    setOverrideState({ mode: next, sig: currentSig });
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VISITOR_COLOR_MODE_KEY, next);
      window.localStorage.setItem(VISITOR_COLOR_THEME_SIG_KEY, currentSig);
    }
  };

  const toggleGlassMode = () => {
    const next = !activeGlassMode;
    setOverrideGlass(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VISITOR_GLASS_MODE_KEY, String(next));
    }
  };

  const resolvedColors = useMemo(
    () =>
      activeColorMode === themeDefaultMode
        ? theme.colors
        : activeColorMode === "dark"
          ? {
              canvas: "#000000",
              surface: "#0A0A0A",
              ink: "#FFFFFF",
              muted: "#A1A1AA",
              accent: theme.colors.accent,
              accentSoft: "#141414",
              border: "#222222",
            }
          : {
              canvas: "#FFFFFF",
              surface: "#F6F8FB",
              ink: "#172033",
              muted: "#657187",
              accent: theme.colors.accent,
              accentSoft: "#F1F5F9",
              border: "#E3E8EF",
            },
    [activeColorMode, themeDefaultMode, theme.colors]
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--bg-canvas", resolvedColors.canvas);
    root.style.setProperty("--bg-surface", resolvedColors.surface);
    root.style.setProperty("--bg-surface-elevated", resolvedColors.canvas);
    root.style.setProperty("--text-primary", resolvedColors.ink);
    root.style.setProperty("--text-secondary", resolvedColors.muted);
    root.style.setProperty("--accent-primary", resolvedColors.accent);
    root.style.setProperty("--accent-primary-hover", resolvedColors.accent);
    root.style.setProperty("--accent-soft", resolvedColors.accentSoft);
    root.style.setProperty("--border-subtle", resolvedColors.border);
    root.style.colorScheme = activeColorMode;
  }, [resolvedColors, activeColorMode]);

  const styleVars = {
    "--bg-canvas": resolvedColors.canvas,
    "--bg-surface": resolvedColors.surface,
    "--bg-surface-elevated": resolvedColors.canvas,
    "--text-primary": resolvedColors.ink,
    "--text-secondary": resolvedColors.muted,
    "--accent-primary": resolvedColors.accent,
    "--accent-primary-hover": resolvedColors.accent,
    "--accent-soft": resolvedColors.accentSoft,
    "--border-subtle": resolvedColors.border,
    colorScheme: activeColorMode,
  } as CSSProperties;

  return (
    <ThemeConfigContext.Provider value={theme}>
      <VisitorColorModeContext.Provider
        value={{
          colorMode: activeColorMode,
          toggleColorMode,
          glassMode: activeGlassMode,
          toggleGlassMode,
        }}
      >
        <div
          style={styleVars}
          data-layout-mode={theme.layoutMode ?? "editorial"}
          data-color-mode={activeColorMode}
          data-glass-mode={activeGlassMode ? "true" : "false"}
          className={cn(
            "flex min-h-screen flex-col bg-canvas text-ink transition-colors duration-300",
            FRAME_CLASSES[theme.frameStyle]
          )}
        >
          {theme.frameStyle === "festive-ribbon" ? (
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-[repeating-linear-gradient(45deg,var(--accent-primary),var(--accent-primary)_14px,var(--accent-soft)_14px,var(--accent-soft)_28px)]"
            />
          ) : null}

          {theme.category === "christmas" ? (
            <>
              <ChristmasSnowfall />
              <ChristmasCenterpiece bannerText={theme.occasionBanner} />
            </>
          ) : theme.occasionBanner ? (
            <div className="border-b border-line bg-accent-soft px-4 py-2 text-center text-xs font-semibold tracking-wide text-accent">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {theme.occasionBanner}
              </span>
            </div>
          ) : null}

          {children}
        </div>
      </VisitorColorModeContext.Provider>
    </ThemeConfigContext.Provider>
  );
}

function ConnectedThemeWrapper({ children }: { children: ReactNode }) {
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const [cachedTheme] = useState<WebsiteThemeConfig | null>(() =>
    readCachedLiveTheme()
  );
  const liveTheme = parseThemeFromSettings(settings);

  useEffect(() => {
    if (liveTheme) {
      cacheLiveTheme(liveTheme, false);
    }
  }, [liveTheme]);

  // While Convex is still loading on a refresh, keep the last cached live theme
  // so the site never flashes back to default blue.
  const activeTheme =
    settings === undefined
      ? (cachedTheme ?? DEFAULT_THEME)
      : (liveTheme ?? DEFAULT_THEME);
  return <ThemeCanvas theme={activeTheme}>{children}</ThemeCanvas>;
}

/**
 * Applies active Convex CMS theme tokens and seasonal frames across all public routes.
 * When Convex is not yet configured, allows local-only preview via the CMS preview mode.
 */
export function PublicThemeWrapper({ children }: { children: ReactNode }) {
  const { isConvexConfigured } = useBackendStatus();
  const [localTheme, setLocalTheme] = useState<WebsiteThemeConfig | null>(null);

  useEffect(() => {
    if (isConvexConfigured) return;

    const syncLocal = () => setLocalTheme(readLocalPreviewTheme());
    const timer = window.setTimeout(syncLocal, 0);
    window.addEventListener(LOCAL_PREVIEW_EVENT, syncLocal);
    window.addEventListener("storage", syncLocal);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(LOCAL_PREVIEW_EVENT, syncLocal);
      window.removeEventListener("storage", syncLocal);
    };
  }, [isConvexConfigured]);

  if (isConvexConfigured) {
    return <ConnectedThemeWrapper>{children}</ConnectedThemeWrapper>;
  }

  return (
    <ThemeCanvas theme={localTheme ?? DEFAULT_THEME}>{children}</ThemeCanvas>
  );
}
