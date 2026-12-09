export type AdminTabId =
  | "overview"
  | "themes"
  | "profile"
  | "homepage"
  | "projects"
  | "albums"
  | "media"
  | "skills"
  | "resources"
  | "inbox"
  | "settings"
  | "audit";

export interface AdminNavSection {
  id: AdminTabId;
  label: string;
  description: string;
}

export const ADMIN_SECTIONS: AdminNavSection[] = [
  { id: "overview", label: "Overview", description: "Portfolio content & inbox summary" },
  { id: "themes", label: "Themes & Templates", description: "Holiday frames, colors & palettes" },
  { id: "profile", label: "Profile & About", description: "Identity, bio, CV & timeline" },
  { id: "homepage", label: "Homepage Editor", description: "Hero copy, portrait & section visibility" },
  { id: "projects", label: "Projects", description: "Case studies, media & publish status" },
  { id: "albums", label: "Photography & Albums", description: "Albums, multi-upload & ordering" },
  { id: "media", label: "Media Library", description: "Assets, replacement & safe deletion" },
  { id: "skills", label: "Disciplines & Tech", description: "Six disciplines & technology list" },
  { id: "resources", label: "Learning Hub", description: "Tutorials, notes & walkthroughs" },
  { id: "inbox", label: "Contact Inbox", description: "Enquiries & message status" },
  { id: "settings", label: "Site Settings", description: "Social links & feature toggles" },
  { id: "audit", label: "Audit Trail", description: "Administrative activity history" },
];
