import type { MetadataRoute } from "next";
import {
  SEED_ALBUMS,
  SEED_LEARNING_RESOURCES,
  SEED_PROJECTS,
} from "@/data/portfolio-seed";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ||
    "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/expertise",
    "/projects",
    "/gallery",
    "/learning",
    "/contact",
  ];

  const projectRoutes = SEED_PROJECTS.map((p) => `/projects/${p.slug}`);
  const albumRoutes = SEED_ALBUMS.map((a) => `/gallery/${a.slug}`);
  const learningRoutes = SEED_LEARNING_RESOURCES.map(
    (r) => `/learning/${r.slug}`
  );

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...albumRoutes,
    ...learningRoutes,
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
