export type PublicationStatus = "draft" | "published" | "archived";

export type ProjectCategory =
  | "web"
  | "mobile"
  | "full-stack"
  | "data"
  | "design"
  | "security";

export type ProjectType =
  | "flagship"
  | "independent"
  | "collaboration"
  | "experiment";

export type DisciplineSlug =
  | "software-engineering"
  | "mobile-development"
  | "cybersecurity"
  | "data-analytics"
  | "ui-ux-design"
  | "media-management";

export interface NavItem {
  label: string;
  href: string;
}

export interface DisciplineItem {
  slug: DisciplineSlug;
  name: string;
  summary: string;
  description: string;
  focusAreas: string[];
  technologies: string[];
}

export interface TechnologyItem {
  name: string;
  category: string;
  disciplineSlug?: DisciplineSlug;
  visible: boolean;
  sortOrder: number;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  projectType: ProjectType;
  ownerContribution: string;
  collaborationNote?: string;
  technologies: string[];
  featured: boolean;
  status: PublicationStatus;
  sortOrder: number;
  liveUrl?: string;
  repoUrl?: string;
  isPlaceholder?: boolean;
}

export interface MediaSlotItem {
  id: string;
  title: string;
  mediaType: "image" | "video";
  altText: string;
  caption: string;
  slotLabel: string;
  aspectRatio?: "4/5" | "16/10" | "4/3";
  url?: string | null;
}

export interface AlbumSummary {
  slug: string;
  title: string;
  description: string;
  categoryLabel: string;
  status: PublicationStatus;
  sortOrder: number;
  items: MediaSlotItem[];
}

export interface TimelineEntry {
  id: string;
  title: string;
  dateLabel: string;
  description: string;
  mediaSlot?: MediaSlotItem;
}

export interface LearningResource {
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  content: string[];
  status: PublicationStatus;
  isPlaceholder?: boolean;
}
