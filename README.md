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

| Script                    | Purpose                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `dev` / `build` / `start` | Next.js                                                                              |
| `lint` / `lint:fix`       | ESLint                                                                               |
| `format` / `format:check` | Prettier (with Tailwind class sorting)                                               |
| `typecheck`               | `next typegen` then `tsc --noEmit` (route types such as `LayoutProps` are generated) |
| `test`                    | Vitest (task 0.3)                                                                    |
| `test:e2e`                | Playwright (task 0.3)                                                                |
| `lhci`                    | Lighthouse CI (task 0.12)                                                            |
| `db:types` / `db:reset`   | Supabase types and reset (task 0.8)                                                  |
| `content:check`           | Lists published `TODO_CONTENT` records (Phase 1, A9)                                 |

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
- Components and client-only code may not import `lib/supabase/service` (service role). The module also imports `server-only`, so a client import fails the build.

## Known local issue: Kiro sandbox and Turbopack fonts

Inside Kiro's command sandbox, `next build` (Turbopack) cannot fetch Google Fonts even though Node and curl can. `next build --webpack` works. The default Turbopack build has not yet been verified outside the sandbox; CI (task 0.12) will confirm it.
