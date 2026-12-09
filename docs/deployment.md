# Deployment & Owner Onboarding Guide

This guide documents how to connect Convex, Clerk, and Vercel when you are ready to deploy your personal portfolio. **Do not publish secrets or deploy until you have verified your environment variables and media approvals.**

## 1. Local Environment Setup

> **Node.js Runtime Note:** Use **Node.js 20, 22, or 24 LTS** locally and on Vercel. Pre-release Node 27 alpha builds use null-prototype HTTP header objects that cause `headers.hasOwnProperty is not a function` inside Next.js 16.5.1's production server runtime.

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## 2. Configure Convex Backend

1. Initialize and link your Convex deployment:
   ```bash
   npx convex dev
   ```
   This populates `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` in `.env.local` and pushes `convex/schema.ts` + all server modules.
2. In the Convex Dashboard, set the environment variable:
   - `CLERK_JWT_ISSUER_DOMAIN` (your Clerk Frontend API / Issuer URL, e.g. `https://<your-clerk-domain>.clerk.accounts.dev`).

## 3. Configure Clerk Authentication

1. Create a Clerk application and copy into `.env.local`:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
2. In Clerk Dashboard → **JWT Templates**, create a new template named **`convex`** using Clerk's Convex preset so `ctx.auth.getUserIdentity()` works in Convex.
3. Disable public sign-ups in Clerk (or restrict access) and note your Clerk User ID (`user_...`).
4. Bootstrap your initial owner record in Convex (one-time CLI command):
   ```bash
   npx convex run admins:bootstrapOwner '{"authSubject":"user_YOUR_CLERK_ID","email":"you@example.com"}'
   ```
5. Optionally set `ADMIN_PRIVATE_ROUTE` in `.env.local` (defaults to `studio`, serving `/admin/studio`).

## 4. Upload Initial Portfolio Content via the CMS

1. Start the local app:
   ```bash
   npm run dev
   ```
2. Sign in at `/admin/studio` (or `/admin/<ADMIN_PRIVATE_ROUTE>`).
3. In **Media Library** and **Photography & Albums**:
   - Upload **Photo 1** (homepage portrait with Samsung laptop), **Photo 2** (Limkokwing University working photo), and **Photo 3** (podium presentation photo).
   - Create albums (e.g., `Professional Portraits`, `Working Moments`, `Presentations & Speaking`) and publish them.
4. In **Homepage Editor** and **Profile & About**:
   - Confirm your public display name, headline, biography, email, WhatsApp, and assign your Hero and About photographs.
5. In **Projects**:
   - Update **Vektolux** with your verified summary, case study details, screenshots, and live/GitHub URLs, then add any independent builds or university collaborations.

## 5. Production Deployment (Vercel + Convex)

Only run after explicit owner review:

1. Deploy Convex production functions & schema:
   ```bash
   npx convex deploy
   ```
2. In Vercel Project Settings → **Environment Variables**, configure:
   - `NEXT_PUBLIC_APP_URL` (your production `https://` URL)
   - `NEXT_PUBLIC_CONVEX_URL` (Convex production URL)
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Clerk production key)
   - `CLERK_SECRET_KEY` (Clerk production secret)
   - `CLERK_JWT_ISSUER_DOMAIN` (also set in Convex production env)
   - `ADMIN_PRIVATE_ROUTE` (custom private CMS segment)
3. Deploy via Vercel Git integration or `vercel --prod`.
4. Bootstrap your production owner record against the production Convex deployment:
   ```bash
   npx convex run --prod admins:bootstrapOwner '{"authSubject":"user_YOUR_PROD_CLERK_ID","email":"you@example.com"}'
   ```

## 6. Verification Commands

Run locally before any release:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Playwright end-to-end checks (after `npm run build` and `npx playwright install chromium`):

```bash
npm run test:e2e
```
