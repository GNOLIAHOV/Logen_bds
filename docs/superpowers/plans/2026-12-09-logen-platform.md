# LOGEN Real Estate Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete, production-ready Vietnamese real estate platform (public showcase, catalog, saved/compare, mortgage calculator, legal dossier workbench, owner listing submission with real image uploads, and a custom single-admin moderation/management portal) inspired by the LOGEN demo.

**Architecture:** One Next.js 15 App Router full-stack project backed by Prisma 6 (SQLite locally, PostgreSQL-ready via `priceMillion: Float?`) and an abstracted `StorageProvider` (`LocalStorageProvider` storing public uploads and private legal documents separately). Customer workflows require zero login (`localStorage` for saved/compare/checklist progress), while `/admin` is protected by HMAC-signed `HttpOnly` session cookies with `sessionVersion` revocation.

**Tech Stack:** Next.js 15 (`^15.3.0`), React 19, TypeScript 5.8, Tailwind CSS v4 (`@tailwindcss/postcss`), Prisma 6 (`^6.6.0`), Zod (`^3.24.0`), Lucide React, Sonner, Vitest (`^3.1.0`), `tsx`.

**Spec:** [2026-12-09-logen-platform-design.md](file:///d:/Tai%20Lieu%20Hoc%20Tap/LOGEN/docs/superpowers/specs/2026-12-09-logen-platform-design.md)

## Global Constraints

- **OS / Shell / Runtime**: Windows, PowerShell 5.1 (never use `&&` or `||`; use `;` and check `$LASTEXITCODE`), Node `v24.14.1`, npm `11.11.0`, Git `2.55.0`.
- **Tech Versions**: `next@^15.3.0`, `react@^19.0.0`, `react-dom@^19.0.0`, `prisma@^6.6.0`, `@prisma/client@^6.6.0`, `tailwindcss@^4.1.0`, `zod@^3.24.0`, `vitest@^3.1.0`.
- **Next.js 15 Conventions**: `params` and `searchParams` are `Promise<...>` and must be `await`ed; `next.config.ts` sets `images: { unoptimized: true }`; `src/middleware.ts` runs on Edge Runtime and only imports Web Crypto (`src/lib/session-token.ts`).
- **Price Unit**: Store prices as `priceMillion: Float?` (million VND; `null` = `Thỏa thuận`).
- **Privacy Invariant**: Public queries/APIs must use `PUBLIC_LISTING_SELECT` and never expose `privateDocImagesJson`, `ownerName`, `ownerPhone`, `ownerEmail`, or `moderationNote`.
- **Hallmark Floor & SEO/A11y Rules**: Tokens declared in `:root`, no `transition: all`, no animating `width`/`height`/`top`/`left`, `overflow-x: clip` on `html`/`body`, `minmax(0, 1fr)` on image grids, instant `:focus-visible`, `prefers-reduced-motion: reduce`, single `<main>` per page, real text inside headings (no empty `aria-hidden` headings), zero `<img src="">`, zero emoji icons, zero `mailto:` forms, zero splash screen.

## Review Focus

1. **Private Data Leakage**: Public `Listing` queries (`GET /api/listings/batch`, `/san-pham`, `/san-pham/[slug]`) MUST never expose `ownerPhone`, `ownerEmail`, `ownerName`, `privateDocImagesJson`, or `moderationNote`, and `/api/admin/private-files/[...path]` MUST return `401` when unauthenticated.
2. **Upload Magic-Byte & Path Traversal Protection**: Upload endpoints MUST inspect magic bytes (`JPEG`/`PNG`/`WebP`), reject disguised HTML/SVG payloads and files > 5 MB, and sanitize storage keys against `../` path traversal.
3. **Price & Mortgage Edge Cases**: `priceMillion = null` (*Thỏa thuận*), `>= 1000` (*tỷ*), `< 1000` (*triệu*), and `0%` annual mortgage interest rate MUST format/calculate cleanly without `NaN`, `Infinity`, or integer overflow.
4. **Listing Status Visibility Rules**: `PUBLISHED` appears in `/san-pham` catalog and detail; `SOLD`/`RENTED` are hidden from default catalog search yet return `200` on `/san-pham/[slug]` with a *"Bất động sản này đã giao dịch"* banner; `DRAFT`/`PENDING`/`NEEDS_INFO`/`REJECTED`/`HIDDEN` return `404` publicly.
5. **Session Revocation on Password Change**: Changing Admin password MUST increment `sessionVersion` so previously issued cookies are immediately rejected (`401` / redirect to `/admin/login`).

---

## File Structure Overview

- Config & Setup: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `.env.example`, `.env`, `src/app/globals.css`
- Seed Media: `public/images/seed/{hero-tower,project-river-city,project-garden-villas,listing-apt-living,listing-townhouse,news-architecture}.png`, `public/images/seed/floorplan-{1,2,3}pn.svg`, `storage/private/seed/sample-redacted-doc.png`
- Data & Domain (`src/lib/` + `prisma/`): `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/{db,format,mortgage,validation,listing-select,site-settings,legal-dossier-data,storage,password,session-token,auth,rate-limit,notify}.ts`, `src/middleware.ts`
- API Routes (`src/app/api/`): public uploads, submissions, leads, batch listings; admin auth, private-files, listings, projects, leads, articles, settings
- Public UI & Pages (`src/app/(public)/`, `src/components/public/`, `src/components/layout/`, `src/components/ui/`, `src/components/providers/`)
- Admin UI & Pages (`src/app/admin/`, `src/components/admin/`)
- Tests (`tests/`): `format.test.ts`, `mortgage.test.ts`, `validation.test.ts`, `listing-select.test.ts`, `storage.test.ts`, `auth.test.ts`, `rate-limit.test.ts`, `api-public.test.ts`, `api-admin.test.ts`

---

## Tasks

- [ ] **Task 1**: Project scaffolding, styling tokens & seed photography (`package.json`, `globals.css`, 6 generated seed PNGs, 3 SVG floorplans, 1 sample private legal doc PNG)
- [ ] **Task 2**: Prisma schema, core domain helpers & seed data with TDD (`format`, `mortgage`, `validation`, `listing-select`, `legal-dossier-data`, `db`, `site-settings`, `prisma/seed.ts`)
- [ ] **Task 3**: Storage provider, Admin auth/sessions, Edge middleware, rate limiter & non-blocking webhook notifier with TDD (`storage`, `password`, `session-token`, `auth`, `rate-limit`, `notify`, `middleware`)
- [ ] **Task 4**: Public & Admin API routes with TDD (`uploads`, `submissions`, `leads`, `listings/batch`, `admin/*` routes)
- [ ] **Task 5**: Shared public design system shell & core reusable interactive components (`SiteHeader`, `SiteFooter`, `StickyContactBar`, `SavedCompareProvider`, `HeroSearchBar`, `ListingCard`, `ProjectCard`, `MortgageCalculator`, `LeadForm`, `FloorplanSwitcher`, `LegalDossierWorkbench`, `ImageUploader`, `ImageLightbox`, `MarkdownContent`)
- [ ] **Task 6**: Public pages — Home (`/`), About (`/gioi-thieu`), Projects (`/du-an`, `/du-an/[slug]`), Listings (`/san-pham`, `/san-pham/[slug]`), Saved & Compare (`/so-sanh`)
- [ ] **Task 7**: Public pages — Owner Submission (`/dang-tin`), Legal Services (`/dich-vu`), News (`/tin-tuc`, `/tin-tuc/[slug]`), Contact (`/lien-he`), Thank You (`/cam-on`), `not-found.tsx`, dynamic `robots.ts` & `sitemap.ts`
- [ ] **Task 8**: Single-Admin management workbench (`/admin/login`, `/admin`, `/admin/duyet-tin`, `/admin/san-pham`, `/admin/du-an`, `/admin/khach-hang`, `/admin/tin-tuc`, `/admin/cai-dat`)
- [ ] **Task 9**: Full verification — `npm test`, `npm run build`, live browser E2E inspection across desktop/tablet/mobile viewports + visual craft audit
