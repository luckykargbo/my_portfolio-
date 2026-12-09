import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  isYouTubeShortUrl,
  parseYouTubeVideosFromSettings,
} from "@/lib/youtube";
import { AGENTIC_VIRAL_DARK_THEME, THEME_PRESETS } from "@/config/themes";
import { AgenticHomeView } from "@/features/home/agentic-home-view";
import { INITIAL_DISCIPLINES, INITIAL_TECHNOLOGIES } from "@/config/site";
import { SEED_ALBUMS, SEED_PROJECTS, SUPPLIED_PHOTO_SLOTS } from "@/data/portfolio-seed";

describe("YouTube Watch & Agentic Build Dark Studio Template", () => {
  it("extracts video IDs from Shorts, watch, and youtu.be URLs safely", () => {
    expect(
      extractYouTubeVideoId(
        "https://youtube.com/shorts/R63PmbD99Hs?si=yg3owwmFXIMnFfgW"
      )
    ).toBe("R63PmbD99Hs");
    expect(
      isYouTubeShortUrl(
        "https://youtube.com/shorts/R63PmbD99Hs?si=yg3owwmFXIMnFfgW"
      )
    ).toBe(true);
    expect(
      extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtu.be/R63PmbD99Hs")).toBe(
      "R63PmbD99Hs"
    );
    expect(extractYouTubeVideoId("https://example.com/watch?v=123")).toBeNull();
    expect(getYouTubeEmbedUrl("R63PmbD99Hs", true)).toContain(
      "https://www.youtube-nocookie.com/embed/R63PmbD99Hs"
    );

    const parsed = parseYouTubeVideosFromSettings([
      {
        key: "youtube_videos",
        stringValue: JSON.stringify([
          {
            id: "yt-1",
            title: "My Demo",
            url: "https://youtu.be/R63PmbD99Hs",
            visible: true,
          },
        ]),
      },
    ]);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].title).toBe("My Demo");
  });

  it("includes Agentic Build Viral Dark Studio as a selectable preset and renders its showcase", () => {
    expect(
      THEME_PRESETS.some(
        (preset) =>
          preset.id === AGENTIC_VIRAL_DARK_THEME.id &&
          preset.layoutMode === "agentic-dark"
      )
    ).toBe(true);

    render(
      <AgenticHomeView
        ownerDisplayName="Owner Name"
        eyebrow="Software Engineering"
        headline="Engineering Systems"
        intro="Portfolio introduction"
        heroSlot={SUPPLIED_PHOTO_SLOTS.heroPortrait}
        aboutSlot={SUPPLIED_PHOTO_SLOTS.universityWorking}
        primaryCtaLabel="Explore My Work"
        primaryCtaHref="/projects"
        secondaryCtaLabel="Contact Me"
        secondaryCtaHref="/contact"
        visibility={{
          showFeaturedProjects: true,
          showDisciplines: false,
          showTechnologies: true,
          showGalleryPreview: true,
          showAboutPreview: true,
          showLearningPreview: false,
        }}
        featuredProjects={SEED_PROJECTS.slice(0, 2)}
        disciplines={INITIAL_DISCIPLINES}
        technologies={INITIAL_TECHNOLOGIES.slice(0, 4)}
        previewAlbums={SEED_ALBUMS.slice(0, 2)}
        previewResources={[]}
      />
    );

    expect(screen.getByText("PORTFOLIO")).toBeInTheDocument();
    expect(screen.getByText(/THINGS I'VE/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Vektolux" })).toBeInTheDocument();
  });
});
