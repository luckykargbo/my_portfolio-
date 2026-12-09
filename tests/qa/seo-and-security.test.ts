import { describe, it, expect } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("Phase 8 SEO & Security Checks", () => {
  it("disallows admin paths in robots.txt and sets sitemap URL", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    expect(rules[0]?.disallow).toEqual(["/admin", "/admin/"]);
    expect(result.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it("includes all public portfolio routes in sitemap.xml and excludes admin", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/about"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/expertise"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/projects"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/projects/vektolux"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/gallery"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/learning"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/contact"))).toBe(true);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });
});
