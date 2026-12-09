import type { DisciplineItem, NavItem, TechnologyItem } from "@/types/portfolio";

/**
 * Core navigation and confirmed baseline identity metadata.
 * Unconfirmed personal details remain explicit placeholders until supplied by the owner
 * or managed dynamically via the Convex CMS in later phases.
 */
export const SITE_CONFIG = {
  brandWordmark: "Portfolio",
  ownerDisplayName: "Owner Name (Pending Confirmation)",
  ownerRoleSummary:
    "Software Engineer · Full-Stack & Mobile Developer · UI/UX Designer",
  universitySummary:
    "Third-year Software Engineering student at Limkokwing University",
  flagshipProjectSummary: "Founder and sole developer of Vektolux",
  metadataTitle: "Personal Portfolio — Software Engineering & Digital Craft",
  metadataDescription:
    "Personal digital portfolio showcasing software engineering, mobile development, cybersecurity, data analytics, UI/UX design, media management, and Vektolux.",
  primaryNav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Expertise", href: "/expertise" },
    { label: "Projects", href: "/projects" },
    { label: "Gallery", href: "/gallery" },
    { label: "Learning", href: "/learning" },
  ] satisfies NavItem[],
  contactCta: {
    label: "Contact",
    href: "/contact",
  } satisfies NavItem,
} as const;

export const INITIAL_DISCIPLINES: DisciplineItem[] = [
  {
    slug: "software-engineering",
    name: "Software Engineering",
    summary: "Architecture, application design, APIs, and full-stack delivery.",
    description:
      "Designing maintainable web systems, backend services, and well-structured codebases with TypeScript, Next.js, Node.js, Python, Java, and C++.",
    focusAreas: ["System Architecture", "Full-Stack Web Apps", "APIs & Databases"],
    technologies: ["Next.js", "React", "TypeScript", "Node.js", "Express", "Convex"],
  },
  {
    slug: "mobile-development",
    name: "Mobile Development",
    summary: "Cross-platform mobile applications built with Flutter and Dart.",
    description:
      "Building responsive mobile interfaces, clean state flows, and practical cross-platform mobile experiences.",
    focusAreas: ["Cross-Platform UI", "State Management", "Mobile Workflows"],
    technologies: ["Flutter", "Dart"],
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    summary: "Defensive mindset, application security, and safe engineering.",
    description:
      "Exploring defensive security concepts, access control, input validation, and secure-by-default software practices.",
    focusAreas: ["Application Security", "Access Control", "Defensive Fundamentals"],
    technologies: ["Python", "TypeScript"],
  },
  {
    slug: "data-analytics",
    name: "Data Analytics",
    summary: "Structured data preparation, analysis, and clear insights.",
    description:
      "Working with data pipelines, Python tooling, and analytical workflows to turn raw information into clear understanding.",
    focusAreas: ["Data Preparation", "Exploratory Analysis", "Reporting"],
    technologies: ["Python", "FastAPI"],
  },
  {
    slug: "ui-ux-design",
    name: "UI/UX Design",
    summary: "Human-centered interfaces, design systems, and Figma prototyping.",
    description:
      "Translating product goals into clean, accessible layouts, typographic hierarchies, and interactive prototypes.",
    focusAreas: ["Design Systems", "Wireframing & Flows", "Interactive Prototypes"],
    technologies: ["Figma", "Tailwind CSS", "Three.js"],
  },
  {
    slug: "media-management",
    name: "Media Management",
    summary: "Digital content curation, photography organization, and presentation.",
    description:
      "Organizing visual storytelling, photography albums, promotional media, and digital communication workflows.",
    focusAreas: ["Visual Storytelling", "Content Curation", "Media Workflows"],
    technologies: ["Figma"],
  },
];

export const INITIAL_TECHNOLOGIES: TechnologyItem[] = [
  { name: "Flutter", category: "Mobile", disciplineSlug: "mobile-development", visible: true, sortOrder: 1 },
  { name: "Dart", category: "Language", disciplineSlug: "mobile-development", visible: true, sortOrder: 2 },
  { name: "Next.js", category: "Framework", disciplineSlug: "software-engineering", visible: true, sortOrder: 3 },
  { name: "React", category: "Frontend", disciplineSlug: "software-engineering", visible: true, sortOrder: 4 },
  { name: "TypeScript", category: "Language", disciplineSlug: "software-engineering", visible: true, sortOrder: 5 },
  { name: "Tailwind CSS", category: "Styling", disciplineSlug: "ui-ux-design", visible: true, sortOrder: 6 },
  { name: "Node.js", category: "Runtime", disciplineSlug: "software-engineering", visible: true, sortOrder: 7 },
  { name: "Express", category: "Backend", disciplineSlug: "software-engineering", visible: true, sortOrder: 8 },
  { name: "Python", category: "Language", disciplineSlug: "data-analytics", visible: true, sortOrder: 9 },
  { name: "FastAPI", category: "Backend", disciplineSlug: "data-analytics", visible: true, sortOrder: 10 },
  { name: "Java", category: "Language", disciplineSlug: "software-engineering", visible: true, sortOrder: 11 },
  { name: "C++", category: "Language", disciplineSlug: "software-engineering", visible: true, sortOrder: 12 },
  { name: "Convex", category: "Backend & DB", disciplineSlug: "software-engineering", visible: true, sortOrder: 13 },
  { name: "Figma", category: "Design", disciplineSlug: "ui-ux-design", visible: true, sortOrder: 14 },
  { name: "Three.js", category: "3D Web", disciplineSlug: "ui-ux-design", visible: true, sortOrder: 15 },
];
