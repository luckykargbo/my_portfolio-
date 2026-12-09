import type {
  AlbumSummary,
  LearningResource,
  MediaSlotItem,
  ProjectSummary,
  TimelineEntry,
} from "@/types/portfolio";

/**
 * Initial media slot definitions mapping the three supplied owner photographs
 * to their initial placements. All assignments remain editable in the CMS.
 */
export const SUPPLIED_PHOTO_SLOTS: Record<
  "heroPortrait" | "universityWorking" | "podiumPresentation",
  MediaSlotItem
> = {
  heroPortrait: {
    id: "slot-photo-1",
    title: "Primary Homepage Portrait",
    mediaType: "image",
    altText:
      "Portfolio owner seated with a Samsung laptop in an innovation-themed setting.",
    caption:
      "Initial Hero Portrait (Photo 1) — clean foreground framing retaining the laptop, editable from the CMS.",
    slotLabel: "Photo 1 · Hero Portrait",
    aspectRatio: "4/5",
  },
  universityWorking: {
    id: "slot-photo-2",
    title: "University Working Moment",
    mediaType: "image",
    altText:
      "Portfolio owner working on a laptop in a Limkokwing University setting.",
    caption:
      "Initial About & Education Moment (Photo 2) — Limkokwing University working environment.",
    slotLabel: "Photo 2 · University & Working Journey",
    aspectRatio: "4/3",
  },
  podiumPresentation: {
    id: "slot-photo-3",
    title: "Public Presentation Appearance",
    mediaType: "image",
    altText:
      "Portfolio owner standing behind a Limkokwing University podium during a presentation.",
    caption:
      "Initial Presentations & Activities Moment (Photo 3) — public speaking appearance.",
    slotLabel: "Photo 3 · Presentations & Appearances",
    aspectRatio: "4/3",
  },
};

/**
 * Honest baseline project catalog. Vektolux is featured first as the owner's
 * flagship project; additional entries are explicit CMS placeholders until
 * the owner supplies verified project records.
 */
export const SEED_PROJECTS: ProjectSummary[] = [
  {
    slug: "vektolux",
    title: "Vektolux",
    summary:
      "Flagship software project founded and solely developed by the portfolio owner.",
    description:
      "Vektolux is the owner's flagship build showcased here as a portfolio case study. Detailed problem framing, architecture notes, screenshots, and verified links will be populated directly from the owner CMS without modifying source code.",
    category: "full-stack",
    projectType: "flagship",
    ownerContribution: "Founder and sole developer.",
    technologies: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Convex"],
    featured: true,
    status: "published",
    sortOrder: 1,
    isPlaceholder: false,
  },
  {
    slug: "independent-web-build-slot",
    title: "Independent Web & API Build (CMS Slot)",
    summary:
      "Placeholder case study slot for an independent full-stack or frontend web application.",
    description:
      "This placeholder reserves space for a verified independent software build. Use the private CMS to replace the title, summary, architecture details, screenshots, and live or repository links.",
    category: "web",
    projectType: "independent",
    ownerContribution: "Owner contribution details pending confirmation.",
    technologies: ["Next.js", "TypeScript", "Node.js", "Express"],
    featured: true,
    status: "published",
    sortOrder: 2,
    isPlaceholder: true,
  },
  {
    slug: "limkokwing-collaboration-slot",
    title: "University Team Collaboration (CMS Slot)",
    summary:
      "Placeholder case study slot for a Limkokwing University team software project.",
    description:
      "Reserved for a confirmed university group build. Team member names, roles, and your specific personal contribution will only appear after you enter and publish them in the CMS.",
    category: "mobile",
    projectType: "collaboration",
    ownerContribution: "Specific personal role pending owner confirmation.",
    collaborationNote:
      "Team details will clearly separate individual contribution from group output once supplied.",
    technologies: ["Flutter", "Dart", "Figma"],
    featured: true,
    status: "published",
    sortOrder: 3,
    isPlaceholder: true,
  },
  {
    slug: "security-and-data-experiment-slot",
    title: "Security & Data Analytics Study (CMS Slot)",
    summary:
      "Placeholder slot for defensive cybersecurity practice or Python/FastAPI data analysis work.",
    description:
      "Reserved for a documented cybersecurity or data analytics project. Publish verified findings, methodology, and repository links through the owner dashboard.",
    category: "data",
    projectType: "experiment",
    ownerContribution: "Owner contribution details pending confirmation.",
    technologies: ["Python", "FastAPI"],
    featured: false,
    status: "published",
    sortOrder: 4,
    isPlaceholder: true,
  },
];

export const SEED_TIMELINE: TimelineEntry[] = [
  {
    id: "timeline-limkokwing",
    title: "Software Engineering Studies — Limkokwing University",
    dateLabel: "Third-Year Student (Confirmed)",
    description:
      "Pursuing a degree in Software Engineering at Limkokwing University, combining academic foundations with hands-on web, mobile, UI/UX, data, and security practice.",
    mediaSlot: SUPPLIED_PHOTO_SLOTS.universityWorking,
  },
  {
    id: "timeline-vektolux",
    title: "Founder & Sole Developer — Vektolux",
    dateLabel: "Flagship Project",
    description:
      "Initiated and independently built Vektolux as a flagship software engineering endeavor.",
  },
  {
    id: "timeline-presentations",
    title: "University Presentations & Public Appearances",
    dateLabel: "Campus & Tech Activities",
    description:
      "Sharing ideas and technical demonstrations in university settings. Additional event dates and descriptions can be added directly through the CMS.",
    mediaSlot: SUPPLIED_PHOTO_SLOTS.podiumPresentation,
  },
];

export const SEED_ALBUMS: AlbumSummary[] = [
  {
    slug: "professional-portraits",
    title: "Professional Portraits",
    description:
      "Primary portrait photography and clean editorial studio frames managed from the CMS.",
    categoryLabel: "Portraits",
    status: "published",
    sortOrder: 1,
    items: [SUPPLIED_PHOTO_SLOTS.heroPortrait],
  },
  {
    slug: "working-moments",
    title: "Working Moments",
    description:
      "Coding, designing, and building across university and independent studio environments.",
    categoryLabel: "Workspace",
    status: "published",
    sortOrder: 2,
    items: [SUPPLIED_PHOTO_SLOTS.universityWorking],
  },
  {
    slug: "presentations-and-speaking",
    title: "Presentations & Speaking",
    description:
      "Podium appearances, campus demonstrations, and technology showcases.",
    categoryLabel: "Appearances",
    status: "published",
    sortOrder: 3,
    items: [SUPPLIED_PHOTO_SLOTS.podiumPresentation],
  },
  {
    slug: "university-and-education",
    title: "University & Education",
    description:
      "Limkokwing University journey, coursework moments, and collaborative sessions.",
    categoryLabel: "Education",
    status: "published",
    sortOrder: 4,
    items: [SUPPLIED_PHOTO_SLOTS.universityWorking],
  },
  {
    slug: "events-and-conferences",
    title: "Events & Conferences",
    description:
      "Workshops, tech gatherings, and community events (ready for CMS uploads).",
    categoryLabel: "Events",
    status: "published",
    sortOrder: 5,
    items: [],
  },
  {
    slug: "projects-behind-the-scenes",
    title: "Projects & Behind the Scenes",
    description:
      "Prototypes, interface sketches, and build progress snapshots.",
    categoryLabel: "Behind the Scenes",
    status: "published",
    sortOrder: 6,
    items: [],
  },
];

export const SEED_LEARNING_RESOURCES: LearningResource[] = [
  {
    slug: "clean-nextjs-convex-architecture-notes",
    title: "Structuring a Modular Next.js & Convex Application (Sample Note)",
    summary:
      "Placeholder technical note illustrating how tutorials, walkthroughs, and study notes appear in the optional Learning Hub.",
    category: "Architecture",
    tags: ["Next.js", "TypeScript", "Convex"],
    content: [
      "This optional Learning Hub allows you to publish programming tutorials, project walkthroughs, and concise engineering notes without building a heavy LMS or student-account portal.",
      "In Phases 3–7, this section connects to the Convex `resources` table and can be toggled on or off from Website Settings in your private dashboard.",
    ],
    status: "published",
    isPlaceholder: true,
  },
  {
    slug: "flutter-state-and-ui-checklist",
    title: "Cross-Platform Mobile UI Checklist in Flutter & Dart (Sample Note)",
    summary:
      "Placeholder resource card ready to be replaced or unpublished from the owner dashboard.",
    category: "Mobile",
    tags: ["Flutter", "Dart", "UI/UX"],
    content: [
      "Replace this sample note from the Learning Resources module of your CMS with real tutorials, architecture write-ups, or university study guides.",
    ],
    status: "published",
    isPlaceholder: true,
  },
];
