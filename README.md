# Sri Hari Traders

Public bilingual (English / Telugu) website and admin CRM for Sri Hari Traders, Proddatur.
Specs live in `.kiro/specs/sri-hari-traders/` (requirements, design, tasks).

## Requirements

- Node 24 (`.nvmrc`)
- pnpm 10 (`packageManager` in `package.json`)

## Setup

```bash
pnpm install
cp .env.example .env.local   # fill in values; never commit .env.local
pnpm dev
```

## Scripts

| Script                    | Purpose                                                                                                                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dev` / `build` / `start` | Next.js                                                                                                                                                                                      |
| `lint` / `lint:fix`       | ESLint                                                                                                                                                                                       |
| `format` / `format:check` | Prettier (with Tailwind class sorting)                                                                                                                                                       |
| `typecheck`               | `next typegen` then `tsc --noEmit` (route types such as `LayoutProps` are generated)                                                                                                         |
| `test` / `test:watch`     | Vitest. `unit` project: node, `tests/unit/**/*.test.ts`. `components` project: jsdom, `*.test.tsx`                                                                                           |
| `test:e2e`                | Playwright on a production build at port 3100, mobile and desktop Chromium, with axe checks. Set `E2E_BASE_URL` to test a running server. First run: `pnpm exec playwright install chromium` |
| `lhci`                    | Lighthouse CI (task 0.12)                                                                                                                                                                    |
| `db:types` / `db:reset`   | Supabase types and reset (task 0.8)                                                                                                                                                          |
| `content:check`           | Lists published `TODO_CONTENT` records (Phase 1, A9)                                                                                                                                         |

Scripts marked with a task number print a placeholder until that task lands.

A Husky pre-commit hook runs lint-staged (ESLint fix + Prettier on staged files).

## Versions (A18, A19)

Recorded at install time, 2026-12-20.

| Package            | Version | Notes                                                                                             |
| ------------------ | ------- | ------------------------------------------------------------------------------------------------- |
| Node               | 24.22.0 |                                                                                                   |
| pnpm               | 10.12.1 |                                                                                                   |
| next               | 16.5.3  | 16+, so `proxy.ts` and Cache Components (`cacheComponents: true`) apply (A18)                     |
| react / react-dom  | 19.3.1  |                                                                                                   |
| tailwindcss        | 4.3.3   |                                                                                                   |
| typescript         | 5.9.3   | `eslint-config-next` 16.5.3 supports TypeScript < 6.1, so 7.x is not used                         |
| eslint             | 9.39.5  | ESLint 10 crashes `import/order` (eslint-plugin-import 2.32) and fails several plugin peer ranges |
| eslint-config-next | 16.5.3  |                                                                                                   |
| prettier           | 3.10.3  |                                                                                                   |

## Import boundaries

ESLint enforces:

- Public site code (`app/[locale]/**`, `components/site/**`, `components/motion/**`) may not import `components/admin`.
- Components and client-only code (`*.client.ts(x)`) may not import `lib/supabase/service` (service role) or `lib/env` (server env). `lib/env` also imports `server-only`, so a client import fails the build; `lib/supabase/service` will do the same when it lands (task 0.9).

## Database (Supabase)

Hosted project `syxkntdhkajoprrlqbkv` (no local Docker). Schema changes live in `supabase/migrations`.

- `pnpm db:verify` applies every migration twice to an in-memory Postgres (PGlite) and checks RLS, triggers and helpers. Run it after any SQL change.
- `pnpm db:sql` rebuilds `supabase/sql-editor/setup.sql`, the paste-ready file for the Supabase SQL editor.
- `pnpm db:types` generates `lib/supabase/database.types.ts` (needs `pnpm exec supabase login` once, outside Kiro's sandbox).
- First owner: sign up, then run `update public.profiles set role = 'owner' where email = '<your email>';` in the SQL editor.

## Admin

`/admin` (English). Staff sign in with email and password; access comes from `public.profiles.role` (owner, manager, staff) and is checked on every request.

- Create a user in Supabase (Authentication → Users → Add user), then run `update public.profiles set role = 'owner' where email = '…';` in the SQL editor.
- Products: create, edit, publish, archive; images upload to the public `product-images` bucket. Owners can delete permanently.
- Saving a product expires the `catalogue` cache tag, so /shop updates on the next request.

## Deployment (Vercel)

Import the GitHub repo, framework Next.js, no build overrides. Set these environment variables for Production and Preview: `NEXT_PUBLIC_SITE_URL` (the deployed origin), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (mark sensitive), `SUPABASE_PROJECT_REF`, `IP_HASH_SALT`, `REVALIDATE_SECRET`, `CRON_SECRET`. Values are in your `.env.local`.

## Environment

`lib/env.ts` (server) and `lib/env.client.ts` (browser) validate variables with zod when first imported and list every missing or invalid name. See `.env.example`.

## Visual identity: "The Art of Learning"

- Palette (CSS variables in `app/[locale]/globals.css`, mirrored in `lib/design/tokens.ts`; a unit test checks they match and that every text pair meets WCAG AA): forest #19372F, ivory #F4F0E6, oxblood #783B43, brick #B65346, brass #AD956A, charcoal #292925. Brass and brick are for marks and large text only.
- Type: Fraunces (editorial serif, headlines), Geist (interface and body), Geist Mono (archival annotations), Caveat (handwritten notes), Noto Sans Telugu. All self-hosted from Fontsource; builds never contact Google Fonts. After bumping a `@fontsource` package run `pnpm fonts:sync`.
- Decorative system in `app/[locale]/(site)/identity.css` and `components/site/ui.tsx`: running heads, mounted prints, catalogue cutouts (stickers), labels, stamps, index cards, drawn underlines.
- Photography: Unsplash placeholders in `lib/images.ts` (TODO_CONTENT: replace with the shop's own photos).
- Visual QA: `PLAYWRIGHT_BROWSERS_PATH=0 node scripts/shoot.mjs http://localhost:3000 / /shop` writes desktop and mobile full-page screenshots to `.shots/` and reports horizontal overflow.

## Known Next.js issue

`notFound()` in a page returns status 404 with `noindex`, but the server HTML is an empty `__next_error__` shell and the localized not-found page renders only after JavaScript loads ([vercel/next.js#100596](https://github.com/vercel/next.js/issues/100596)). Revisit when Next.js ships a fix.

## Known limits inside Kiro's command sandbox

- Chromium cannot start inside the sandbox (macOS denies its Mach port lookups), so `pnpm test:e2e` must run in your own terminal or in CI.
- The sandbox cannot write to `~/Library/Caches`. To install Playwright browsers from inside it, use `PLAYWRIGHT_BROWSERS_PATH=0 pnpm exec playwright install chromium` and run tests with the same variable.
