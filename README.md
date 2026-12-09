# Personal Portfolio & Owner CMS

A personal digital portfolio website and private owner-operated Content Management System built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Zustand, Convex, and Clerk.

## Public Routes

- `/` — Home (hero, identity strip, featured projects with Vektolux first, six disciplines, tech stack, gallery preview, about preview, contact CTA)
- `/about` — Biography, Limkokwing University education, journey milestones, and CV slot
- `/expertise` — Interactive 3D Digital Studio (with non-WebGL accessible fallback), six disciplines, and technology catalog
- `/projects` & `/projects/[slug]` — Filterable projects showcase and detailed case studies
- `/gallery` & `/gallery/[slug]` — Owner-created photography/video albums with keyboard-accessible lightbox
- `/learning` & `/learning/[slug]` — Optional, CMS-toggleable Learning Hub
- `/contact` — Validated, rate-limited contact form + direct channels

## Private CMS

- `/admin/[privateRoute]` (defaults to `/admin/studio`, configurable via `ADMIN_PRIVATE_ROUTE`, `noindex`)
- Protected by Clerk authentication + server-side Convex `admins` role checks (`owner` / `editor`)
- Modules: Overview, Profile & About, Homepage Editor, Projects, Photography & Albums, Media Library, Disciplines & Tech, Learning Hub, Contact Inbox, Site Settings, and Audit Trail.

## Scripts

- `npm run dev` — Start development server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit & component suite
- `npm run build` — Run production Next.js build
- `npm run test:e2e` — Run Playwright end-to-end smoke tests

See [docs/deployment.md](docs/deployment.md) for Convex, Clerk, and Vercel setup steps.
