# Implementation Plan

Rules for every task:
- Implement, then run `pnpm lint && pnpm typecheck && pnpm test` for the touched scope.
- Commit with a Conventional Commit message (`feat(site): …`, `feat(admin): …`, `chore: …`) referencing the task number.
- No TODO_CONTENT value is replaced with invented data.

Phase gate (end of every phase): full lint, typecheck, unit + DB tests, production build, Lighthouse mobile on the phase's pages; fix regressions before starting the next phase.

---

## Phase 0: Foundation

- [x] 0.1 Initialise repository and tooling
  - `git init`, `.gitignore`, `.editorconfig`, `.nvmrc` (Node 24), `packageManager` pnpm
  - Scaffold Next.js (App Router, TS, Tailwind, ESLint, no `src/`), confirm versions and record them in README (A18, A19)
  - `tsconfig` strict + `noUncheckedIndexedAccess`; path alias `@/*`
  - Prettier + `prettier-plugin-tailwindcss`; ESLint with `jsx-a11y`, import order, `no-restricted-imports` (site may not import `components/admin`, client code may not import `lib/supabase/service`)
  - Husky + lint-staged pre-commit
  - Scripts listed in R1.4 (stubs where tooling arrives later)
  - _Requirements: R1.1–R1.4_

- [x] 0.2 Environment validation
  - `lib/env.ts` with zod server/client schemas, `server-only` guard; `.env.example` per design §15
  - Unit test: missing required var throws a readable error
  - _Requirements: R1.6, R1.7_

- [x] 0.3 Test harness
  - Vitest (+ jsdom project for components), fast-check, Testing Library
  - Playwright config (mobile Chromium + desktop), `@axe-core/playwright`, a smoke test hitting `/`
  - _Requirements: R1.4, R29_

- [x] 0.4 Design tokens, fonts and global styles
  - CSS variables + Tailwind `@theme` mapping (design §4); neutral scale from ink
  - `next/font` setup: Poppins, Inter, Noto Sans Telugu (te-only preload), Caveat
  - Fluid type scale, Telugu scaling, focus ring, selection colour, reduced-motion base CSS
  - Contrast unit test across the token pairs in design §4
  - _Requirements: R2.1–R2.6_

- [x] 0.5 i18n foundation
  - next-intl routing (`as-needed`, no detection), request config, navigation helpers
  - `messages/en.json` and `messages/te.json` (shell strings; Telugu marked `needs_review` in a sidecar `messages/te.review.json`)
  - `lib/i18n/localized.ts` + property tests (fallback, key parity)
  - `LanguageToggle` (same path, cookie, `language_switched` event stub)
  - _Requirements: R3.1–R3.6_

- [x] 0.6 Layout shell
  - `app/[locale]/layout.tsx` (html lang, fonts, provider) and `(site)/layout.tsx`
  - Header (logo wordmark placeholder, nav, search entry, toggle, WhatsApp button), scroll progress bar (CSS `animation-timeline: scroll()` with JS fallback), skip link
  - Mobile sticky bottom bar (Call, WhatsApp, Find My Kit) with safe-area insets
  - Footer skeleton (address, hours, links, GST field hidden when empty) from `lib/config/business.ts` for now
  - Localised `not-found.tsx` + `[...rest]` catch-all
  - _Requirements: R4.1–R4.5_

- [x] 0.7 Core pure utilities
  - `lib/phone.ts`, `lib/whatsapp/link.ts`, `lib/money.ts`, `lib/slug.ts`, `lib/isbn.ts`
  - Property tests 5–8 from design §13
  - _Requirements: R14.1, R22.2, R3.6_

- [x] 0.8 Supabase project and base migrations
  - `supabase init`; link project or local stack (per Open Question 2)
  - Migration `0001_extensions_enums.sql`: extensions, enums (design §6.1)
  - Migration `0002_identity.sql`: `roles`, `profiles`, `app.*` helper functions, permission seed (design §6.3), trigger creating a `profiles` row on `auth.users` insert
  - Migration `0003_system.sql`: `audit_logs` + `app.audit()` trigger function, `set_updated_at`, `rate_limits` + `app.rate_limit_hit`, `notifications`, `notification_templates`, `analytics_events`
  - RLS enabled on all; pgTAP test asserting RLS on every table and audit append-only
  - `pnpm db:types` → `lib/supabase/database.types.ts`
  - _Requirements: R5.1–R5.3, R26.3_

- [x] 0.9 Supabase clients
  - `lib/supabase/public.ts` (cookie-less anon), `server.ts` (`@supabase/ssr`), `browser.ts`, `service.ts` (`server-only`)
  - `lib/cache/cached.ts` + `lib/cache/tags.ts` (design §3)
  - _Requirements: R18.5_

- [x] 0.10 Admin auth guard
  - `proxy.ts`: compose next-intl (site paths) + Supabase session refresh (`/admin`), redirect anonymous `/admin/*` → `/admin/login?next=`
  - `app/(admin)/layout.tsx` (own `<html>`, `noindex`, theme provider), `admin/login` page (email + password, reset link)
  - `lib/auth/guard.ts`: `requireStaff()`, `requirePermission()`; non-staff → 403 page + sign-out
  - `lib/auth/permissions.ts` + parity test (property 12)
  - Disable sign-ups in Supabase config; script `pnpm admin:invite <email> <role>` (service role) to create the first Owner
  - Headers: admin `X-Robots-Tag`, `Cache-Control: no-store`; robots disallow
  - Playwright: anonymous → redirect; staff → dashboard placeholder; non-staff → 403
  - _Requirements: R5.4–R5.7, R20.1–R20.3_

- [x] 0.11 Security headers baseline
  - `lib/security/headers.ts`; site static CSP via `next.config` headers; admin nonce CSP in proxy (design §11)
  - Test: response headers present on `/` and `/admin/login`
  - _Requirements: R19.5_

- [x] 0.12 CI and Lighthouse
  - `.github/workflows/ci.yml` (design §14), `lighthouserc.json` with R18 assertions
  - Run LHCI locally on the shell and record baseline in `docs/perf-log.md`
  - _Requirements: R1.5, R18.1_

- [ ] 0.13 Phase 0 gate
  - Verify exit criteria: boots, toggle works, `/admin` protected, CI green, Lighthouse recorded

---

## Phase 1: Public site v1 + Admin basics

### 1A. Data and shared building blocks

- [ ] 1.1 Catalogue and content migrations
  - `0004_catalog.sql`: categories, publishers, boards, classes, products, product_images, product_costs, inventory_movements; tsv + stock triggers; indexes (design §6.4)
  - `0005_leads.sql`: quote_requests, quote_notes, quote_attachments, ref sequence (§6.5)
  - `0006_notebooks.sql`: notebook_options, notebook_price_rules, notebook_gallery (§6.6)
  - `0007_content.sql`: site_settings, hours_overrides, content_blocks, testimonials, faqs, media_assets (§6.7)
  - Attach audit trigger to all admin-managed tables; RLS policies per §6.10
  - Storage buckets + policies (§6.11)
  - pgTAP RLS matrix tests: anon cannot read drafts, costs, leads, audit, `alerts` setting; Staff cannot delete; Delivery cannot read products admin-side
  - _Requirements: R5.2, R12.4, R19.7, R26.1, R29.2_

- [ ] 1.2 Seed data
  - `seed.sql`: business facts table → `site_settings`; hours; Google rating 4.4 / 138; categories from the brief (7); generic boards/classes; publishers Oxford and Orange (names only, A7); notebook option kinds with brief values (sizes A4/A5/B5/custom, pages 100/144/172/200, six rulings) and price rules `TODO_CONTENT` (inactive); content blocks for every home section, About, legal pages with `TODO_CONTENT`; unpublished placeholder testimonials; FAQs `TODO_CONTENT`
  - `scripts/content-check.ts` (A9)
  - _Requirements: R8.13, R11.1, A7–A9_

- [ ] 1.3 Public data layer
  - `lib/data/public/{settings,content,products,categories,publishers,faqs,testimonials,notebooks}.ts` using `cachedQuery` + tags
  - `revalidateEntity()` helper computing affected tags
  - Unit tests for tag computation (e.g. product rename invalidates old and new slug)
  - _Requirements: R18.5, R22.6, R25.3_

- [ ] 1.4 Site component library
  - Button variants, Card, Tag, PriceChip, Stepper, Modal/Drawer (Radix Dialog), Toast, Skeleton, Stamp, HighlighterText, RuledBackground, TornDivider, TapeDivider, animated Checkmark
  - Input with ink-underline focus, Field/error wiring (ARIA)
  - Component tests for Stepper keyboard behaviour and Field error association
  - _Requirements: R2.7, R17.1_

- [ ] 1.5 Motion foundation
  - `lib/motion/profile.ts` + property test 13; `MotionProfileProvider`, `data-motion` attribute
  - `SmoothScroll` (Lenis ↔ GSAP ticker/ScrollTrigger), `LazyEnhancer`, `useSectionMotion` (gsap.context lifecycle)
  - `split-text` util (a11y-safe), `CustomCursor`, `Magnetic`, `TransitionLink` + view-transition CSS + `template.tsx` fallback
  - Verify zero animation libraries in the initial `/` chunk (bundle script)
  - _Requirements: R6.1–R6.9, R18.3_

- [ ] 1.6 Open/closed status
  - `lib/hours/open-status.ts` + property tests 1–4
  - `<OpenStatus>` client island (fixed-size skeleton, 60 s refresh, pulsing dot)
  - Wire into footer, header (compact), contact, visit section
  - _Requirements: R9.1–R9.5_

- [ ] 1.7 WhatsApp templates, analytics and notifications
  - `lib/whatsapp/templates.ts` (6 templates, EN/TE), `<WhatsAppButton template vars>`
  - `lib/analytics/track.ts` + `app/api/events/route.ts` (validated, rate-limited, no IP/UA); Vercel Analytics in site layout
  - `NotificationService`, `EmailChannel` (Resend), React Email template `lead-created`, WhatsApp API channel interface stub
  - Unit tests: template rendering, truncation, failed send records `notifications` row
  - _Requirements: R14.1–R14.5, R27.1–R27.3, R28.1–R28.2_

- [ ] 1.8 Public form pipeline
  - `lib/security/{turnstile,rate-limit,uploads,svg-sanitize}.ts`
  - `lib/validation/lead.ts` (school, notebook, callback, missing-school variants)
  - `submitLead` and `requestUploadSlots` server actions (design §7, §6.11); orphan cleanup cron route
  - `<PublicForm>` wrapper: honeypot, timing, lazy Turnstile, success state with reference + WhatsApp link
  - Tests: zod schemas, honeypot/timing rejection, rate-limit function (pgTAP), magic-byte sniffing, SVG sanitiser strips scripts/handlers
  - _Requirements: R10.3–R10.5, R19.1–R19.4, R19.7_

### 1B. Public pages

- [ ] 1.9 SEO foundation
  - `buildMetadata`, JSON-LD builders (LocalBusiness/BookStore, Product, BreadcrumbList, FAQPage), `sitemap.ts`, `robots.ts`, default OG image route
  - Tests: JSON-LD shape snapshots; hours spec correct for Mon–Sat split shift
  - _Requirements: R16.1–R16.4, R3.5_

- [ ] 1.10 Footer and header final
  - Footer from settings: address, live hours, map link, quick links, publishers list, GST (hidden when empty), outlined wordmark ink-fill on scroll
  - Header search entry links to `/shop?q=` (basic title search for now)
  - _Requirements: R4.3, R8.12_

- [ ] 1.11 Preloader
  - Pen-stroke SVG wordmark (temporary until logo supplied), session flag, profile gating, overlay over painted hero
  - _Requirements: R7.1–R7.3_

- [ ] 1.12 Home: Hero
  - Server markup, CSS mask-rise + highlighter swipe, two doors with hover/focus expand, stationery cut-out SVGs, idle-loaded parallax enhancer (scroll + mouse on `full`)
  - Verify LCP element and timing in Lighthouse
  - _Requirements: R8.1–R8.2_

- [ ] 1.13 Home: Kit finder section
  - Searchable school combobox (ARIA), class picker; reads live kits (empty until Phase 2) → empty state with `missing_school` WhatsApp prefill and optional "tell us" mini form (creates lead)
  - Assemble animation component (motion `layout`) + rolling total, exercised in Storybook-free dev fixture page under `/dev/kit-demo` (dev only, excluded from build)
  - `kit_finder_used` event
  - _Requirements: R8.3, R28.1, A5_

- [ ] 1.14 Home: Trust strip and stat counter
  - "4.4 on Google" from settings with count-up, link to Maps URL; publishers stocked; delivery to schools and homes; stamps per A6
  - _Requirements: R8.4_

- [ ] 1.15 Home: Custom notebooks scroll story
  - Server static-steps markup; `full`-only pinned ScrollTrigger timeline (cover colour layers, logo stamp, ruling morph, page count, callouts); `lite`/`reduced` static steps
  - _Requirements: R8.5, R6.3–R6.4_

- [ ] 1.16 Home: For Schools steps, marquee, categories
  - 3 steps with dashed line draw + sequenced icons
  - Publishers marquee (wordmarks until logos), pause on hover/focus, velocity-scaled speed, reduced = static list
  - Category cards with tilt + image zoom-reveal (illustrated placeholders until photos)
  - _Requirements: R8.6–R8.8_

- [ ] 1.17 Home: Testimonials, Visit us, Final CTA
  - Testimonials per A8
  - Visit section: map facade → embed on click, pin drop, address, directions, `<OpenStatus>`, photo strip (placeholders)
  - Final CTA (WhatsApp + Call, `call_click` event)
  - _Requirements: R8.9–R8.11_

- [ ] 1.18 For Schools page
  - Pitch sections, 3 steps, what we supply, delivery coverage (TODO_CONTENT), FAQ accordion (scope `schools`) + FAQPage JSON-LD
  - Quote form (R10.2) on the shared pipeline, multi-file booklist upload with progress
  - Portal CTA (coming soon + WhatsApp)
  - _Requirements: R10.1–R10.7_

- [ ] 1.19 Custom Notebooks page and configurator
  - Option pickers from `notebook_options`; custom size inputs with bounds
  - Cover mockup (SVG cover + ruling pattern layers) with client-side logo compositing (PNG/SVG via object URL, PDF chip)
  - `lib/notebook/estimate.ts` + property test 9; estimate display and "estimate only" note; no-match state
  - Submit through pipeline with spec JSON (server recomputes estimate); gallery (hidden when empty in prod)
  - `notebook_configured` event
  - _Requirements: R11.1–R11.7_

- [ ] 1.20 Basic shop and product page
  - `/shop`, `/shop/category/[slug]` (paginated grid, basic `?q=` title/ISBN match), product card with stock badge and "Ask on WhatsApp"
  - `/shop/[slug]`: gallery, details, description, related (same category/publisher), share (Web Share API + copy fallback), Product + Breadcrumb JSON-LD, OG image
  - _Requirements: R12.1–R12.4, R16.2–R16.3_

- [ ] 1.21 Publishers, About, Contact
  - `/publishers` grid, `/publishers/[slug]` product list
  - `/about` from content blocks (TODO_CONTENT)
  - `/contact`: map facade, NAP, WhatsApp, hours + status, directions, callback form (`source = callback`)
  - _Requirements: R13.1–R13.3_

- [ ] 1.22 Utility pages
  - `/privacy`, `/terms`, `/refunds` from content blocks; animated 404 (ink blot) and 500 (`error.tsx`, `global-error.tsx`); consent notice
  - _Requirements: R15.1–R15.2_

### 1C. Admin

- [ ] 1.23 Admin shell
  - shadcn init (admin-scoped CSS), sidebar (permission-filtered), top bar, theme toggle, command palette, `useHotkeys` (`/`, `n`, `g x`, `?`), toasts, skeletons
  - `adminAction()` wrapper (parse → permission → session client → revalidate → `ActionResult`)
  - Generic `<DataTable>` with URL-state pagination/filter/sort; `<I18nField>`; image manager (dnd-kit + react-easy-crop + sharp pipeline)
  - _Requirements: R21.1–R21.2, R21.4, R25.1_

- [ ] 1.24 Owner 2FA and user management
  - TOTP enrolment/verification for Owner, AAL2 enforcement in `requireStaff()`
  - Users page: invite (email), change role, deactivate (Owner only); roles view
  - Phone OTP login behind `features.phone_otp` (A14)
  - _Requirements: R20.1, R20.4–R20.5_

- [ ] 1.25 Admin: Catalogue meta CRUD
  - Categories, Publishers (logo upload, marquee flag), Boards, Classes: list, create/edit, drag ordering, deactivate; delete blocked when referenced (Owner only otherwise)
  - Revalidation on save
  - _Requirements: R23.1–R23.2_

- [ ] 1.26 Admin: Products
  - List with search/filters/sort/bulk actions (publish/unpublish/archive; Owner: bulk price edit via RPC, delete)
  - Create/edit form (R22.2), ISBN validation + duplicate warning, optional Open Library prefill, cost field gated by `costs.read`, stock adjustments as movements, duplicate product, archive
  - CSV import with dry-run preview and row errors; CSV export of filtered list
  - Revalidation on save; Playwright: create product → visible on `/shop/[slug]` within 5 s; edit title → updated
  - _Requirements: R22.1–R22.6, R29.3_

- [ ] 1.27 Admin: Leads pipeline
  - Kanban (dnd-kit, keyboard move menu, fractional positions) + table view; filters by source/assignee/date
  - Lead detail drawer: all fields, rendered notebook spec + logo preview (signed URL), attachments, notes timeline, assignee, follow-up picker
  - WhatsApp reply templates; Realtime updates; disabled "Convert to order"
  - Notification retry button for failed alerts
  - _Requirements: R24.1–R24.6, R27.2_

- [ ] 1.28 Admin: Content, Settings, Notebook options
  - Content editors per block kind (zod-schema-driven forms), banners/announcements with date windows, testimonials, FAQs, shop photos, publisher logos, legal pages; Preview links
  - Settings: business/NAP, WhatsApp number, weekly hours editor, date overrides, Google rating/count/URLs, GST, alert recipients, feature flags
  - Notebook options + price rules + gallery management
  - Revalidation on save; Playwright: edit home hero headline → updated on `/` within 5 s
  - _Requirements: R25.1–R25.4, R11.1_

- [ ] 1.29 Admin: Dashboard and audit log
  - Widgets: leads by status, follow-ups due/overdue, low stock, recent activity, quick actions, Phase 3 placeholders
  - Audit log page with filters and diff view
  - _Requirements: R21.3, R26.2_

### 1D. Hardening and gate

- [ ] 1.30 Accessibility pass
  - Keyboard walkthrough of every page and widget, focus order, target sizes, axe in Playwright on `/`, `/schools`, `/notebooks`, `/shop/[slug]`, `/contact`, `/te`
  - _Requirements: R17.1–R17.3_

- [ ] 1.31 Performance pass
  - Image audit (sizes, priority on LCP only), font preload audit, bundle-size check, lazy enhancer verification on a throttled low-end profile (4× CPU, Slow 4G), CLS audit of status/skeletons
  - _Requirements: R18.1–R18.4_

- [ ] 1.32 Phase 1 E2E
  - Playwright: notebook quote end to end (lead in DB, notification row `sent` with Resend test mode), admin login, product edit with public revalidation
  - _Requirements: R29.3_

- [ ] 1.33 Phase 1 gate
  - Lint, typecheck, unit/DB/E2E tests, build, Lighthouse mobile ≥90 (×4 categories) on R18.1 pages; record results in `docs/perf-log.md`
  - Confirm exit criteria in requirements.md

---

## Phase 2: Kits (outline)

- [ ] 2.1 Migrations: schools, academic_years, booklists, booklist_items, kits, product_prices; RLS + tests
- [ ] 2.2 Admin: Schools module (profile, contacts, strengths, kits flag)
- [ ] 2.3 Admin: Booklists and kits builder (product picker, compulsory/optional, qty, auto-sum + override, Draft → Verified → Live, copy last year)
- [ ] 2.4 Public `/kits` finder + `/kits/[school]/[class]` deep links, toggles, quantities, upsell row, reserve-at-shop (creates lead `kit_enquiry`), WhatsApp prefilled order
- [ ] 2.5 Printable kit PDF (react-pdf route handler)
- [ ] 2.6 Home kit-finder section on real data; class/location landing pages; sitemap entries
- [ ] 2.7 Playwright: kit finder flow; Phase 2 gate

## Phase 3: Commerce (parked, out of v1 scope; see requirements.md scope decision)

- [ ] 3.1 Search: `search_products` RPC (FTS + trigram + filters + sort), instant search UI, filters and facets on `/shop`
- [ ] 3.2 Migrations: customers, orders, order_items, order_status_events, payments, invoices, deliveries, suppliers, purchase_entries
- [ ] 3.3 Cart (local + server-priced), checkout (guest, address, delivery vs pickup)
- [ ] 3.4 Razorpay order creation, Checkout, signature-verified idempotent webhook, confirmation page, emails + WhatsApp link
- [ ] 3.5 Admin Orders (status flow, assign delivery, invoice/challan/packing slip PDFs with GST placeholders), convert lead to order, kit "Buy online"
- [ ] 3.6 Inventory module (movements, adjustments, low-stock alerts, purchases, edition-change flag)
- [ ] 3.7 Payments and Ledger (Razorpay sync, offline receipts, outstanding + ageing, reminders)
- [ ] 3.8 Customers module; order-tracking lookup page; Excel import/export
- [ ] 3.9 Playwright: checkout in Razorpay test mode; Phase 3 gate

## Phase 4: School portal and reports (outline)

- [ ] 4.1 School user invites (email / phone OTP), `school_users`, RLS by `app.current_school_id()` + tests
- [ ] 4.2 Portal dashboard: booklists, strengths, orders and timeline, invoices, outstanding, payment links, delivery tracking, school rates
- [ ] 4.3 One-click reorder of last year's list
- [ ] 4.4 Reports module (sales by period/category/publisher/school, top sellers, dead stock, outstanding; CSV/Excel)
- [ ] 4.5 Delivery role: assigned deliveries, proof photo/signature upload
- [ ] 4.6 Playwright: school login sees only own data; Phase 4 gate

## Final

- [ ] F.1 All 5 critical Playwright flows green in CI
- [ ] F.2 README: setup, env vars, Supabase, deployment, domain redirect plan, admin guide; seed data review
