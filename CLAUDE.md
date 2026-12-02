# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`apps/web` (yovany.dev) is the personal site of a **senior software engineer** (Yovany Luis, AI agents). Audience: a startup founder/CTO/head of engineering who got a short email from Yovany and opens the site to decide whether to reply. It must read as an engineer's site, never as an agency or consultancy funnel.

**Discretion rule:** Yovany is searching discreetly. No copy may say "available", "for hire", "booking", "clients", "engagements", "services" or "fit call". Copy is first person, concrete, plain; no em dashes in new copy; no marketing adjectives; no invented numbers (only facts Yovany confirmed). Nothing about his current employer beyond what is already on the page.

Home sections: Nav · StatusBar · Hero · Worked at · Proof (#proof) · Selected work (#work) · Experience (#experience) · Testimonials (hidden while empty) · About (#about) · Contact (#contact) · Footer. Case studies take an optional `href` for future `/work/[slug]` pages.

Removed in the 2026-12 repositioning (do not reintroduce): the consultancy funnel (Problem, Services, FAQ, FinalCta), the lead magnet (`LeadForm`, `/api/subscribe`, `public/guide.pdf`, Resend/ConvertKit, `resend`/`zod` deps), `BookCallButton` and the `/call` page (now a permanent redirect to `/#contact`), the Caveat font and `.annotate`, the X link, the outdated résumé PDF.

## Commands

Run from the repo root (Turborepo orchestrates the single `web` app):

- `pnpm dev` — start the dev server (`web` on port 3000)
- `pnpm build` — production build
- `pnpm lint` — ESLint, fails on any warning (`--max-warnings 0`)
- `pnpm check-types` — `next typegen && tsc --noEmit` (run this after touching types/routes)
- `pnpm format` — Prettier over `**/*.{ts,tsx,md}`

Filter to one package with `pnpm dev --filter=web` (or `--filter=@repo/ui`). There is no test suite. `pnpm` is required (`packageManager: pnpm@9`).

## Structure

A Turborepo monorepo with **two Next.js apps** plus shared config:

- `apps/web` — the yovany.dev site (Next.js 16 App Router, React 19, Tailwind v4). Despite the README (a stock create-turbo template), there is no `docs` app.
- `apps/sendero` — the **Sendero** agency marketing site (`sendero.pro`), a fully separate brand: bilingual ES/EN via **next-intl** (`[locale]` routing, `proxy.ts`), **warm-paper editorial** design — a deliberate **sibling of yovany.dev** (`apps/web`): near-black ink `#0c0c0b` on off-white paper `#faf9f6`, 1px hairlines (no glow/gradients/cards), one deep-green **"Monte"** accent `#235f41` used sparingly, **Archivo** display + **Geist**/**Geist Mono** (the shared body/label faces), on retained **shadcn/ui** primitives + Tailwind v4. Structure lives in semantic classes in `app/globals.css` (`.section`/`.shell`/`.kicker`/`.svc`/`.work-row`/etc.), not utility soup. The "sendero" (trail) motif shows up as the hero elevation map + dashed process waypoints. Dev on **port 3001**. Deliberately isolated from `web` at the brand level — different domain, accent, and i18n approach; shares the `@repo/*` config packages, the Geist faces, and PostHog analytics. Booking uses **`@calcom/embed-react`** (`calLink` from `NEXT_PUBLIC_CALCOM_LINK`, e.g. `yovany/30min`), themed Monte. Positioning (2026-11-14): Sendero is the agency behind **Citania** (featured as product 01; every Citania link goes out to `https://citania.mx` via `components/layout/product-link.tsx`, tracked as `product_click` + UTM params — sendero.pro never sells to clinics directly) plus custom software. LFPDPPP privacy notice at `/privacidad` (`components/sections/privacy-notice.tsx`, Spanish on both locales, bracketed placeholders still to fill). WhatsApp contact channel is currently disabled (graceful no-op). Its copy lives in `apps/sendero/messages/{es,en}.json`; config in `apps/sendero/lib/site.ts`.
- `packages/ui` (`@repo/ui`) — stub shared component library, exported as raw `.tsx` via `./src/*`. Currently unused by both apps' real UI.
- `packages/eslint-config` (`@repo/eslint-config`), `packages/typescript-config` (`@repo/typescript-config`) — shared configs consumed via `workspace:*`.

## Architecture & conventions

**All copy lives in `apps/web/lib/content.ts`.** Hero, metrics, case studies, experience, about, contact — every string is a typed `const` export there. The page components in `app/page.tsx` are presentational and read from these exports. To change site text, edit `content.ts`, not the components.

**`apps/web/lib/site.ts` is the single source of truth for identity and config** (URL, title/description, email, social links, `INTRO_CALL_URL`, portrait). `SITE.resume` is `string | null`; every résumé link hides itself while it is null.

**Graceful no-op on missing env is the house style for integrations.** `lib/analytics.ts` (PostHog) checks for its key and silently no-ops when unconfigured. PostHog runs with autocapture, session recording and surveys off: pageviews plus an explicit `outbound_click` event (`target` property) fired by `app/components/TrackedLink.tsx` on email, intro call, GitHub, LinkedIn, résumé and case links. Never throw because a key is absent.

**Env vars** are declared in `turbo.json`'s `globalEnv` (so the build cache busts on change); `apps/web` only uses `NEXT_PUBLIC_POSTHOG_KEY`/`NEXT_PUBLIC_POSTHOG_HOST` (shared with the Sendero app). Add new vars there too. `.env*` is gitignored.

**Security headers and CSP** are set in `apps/web/next.config.js` `headers()`. The CSP allows self plus the PostHog host (and its assets CDN); adding any third-party script, font or frame means updating it.

**SEO/metadata is centralized in `app/layout.tsx`** (Metadata API, a single JSON-LD `Person`) driven off `site.ts`. OG image, icons, sitemap, and robots use Next file conventions (`opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx`, `sitemap.ts`, `robots.ts`) — there are no static equivalents.

Fonts are loaded via `next/font` (Hanken Grotesk from Google; Geist Sans/Mono local in `app/fonts/`) and exposed as CSS variables. Styling is Tailwind CSS v4 (PostCSS plugin, single `app/globals.css`).

## Retired: `/sistema-de-clientes` (2026-11-14)

The Spanish "Agente de WhatsApp con IA" subtree (`app/sistema-de-clientes/*`, its lead API, `content/sistema-de-clientes/*`, the `SC` config, `sc_*` events and `.sc-*` styles) was removed. The clinic offer now lives on **citania.mx**; `next.config.js` permanently redirects (308) `/sistema-de-clientes` and every sub-path to `https://citania.mx` (query strings pass through). `docs/imper.md`, `docs/clientes.md` and `docs/sistema-de-clientes-plan.md` are kept as historical context only.

