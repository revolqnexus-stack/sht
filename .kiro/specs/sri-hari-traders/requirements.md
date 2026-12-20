# Requirements: Sri Hari Traders Website + Admin CRM

## Introduction

Sri Hari Traders is a book store, stationery shop, book and ink dealer, and school supplier in Proddatur, Andhra Pradesh. This project delivers:

1. A public, bilingual (English / Telugu), animated marketing and commerce website.
2. A separate admin CRM at `/admin` for the owner and staff.
3. Later, a login-only school portal at `/portal`.

> **Scope decision (v1), from the client:** no online payments, no Razorpay, no cart or checkout, no order, delivery or inventory workflows. WhatsApp is the ordering channel; payment and fulfilment happen offline at the shop. v1 is the public catalogue (books, government publications, stationery, notebooks), the admin for products and images, WhatsApp CTAs, and basic enquiries if needed. Phase 3 below and the commerce parts of Phases 2 and 4 are parked, not planned. Each migration creates only what shipped code uses.

This document covers **Phase 0 (Foundation)** and **Phase 1 (Public site v1 + Admin basics)** in full detail. Phases 2 to 4 are outlined at the end and will be detailed before they start.

Acceptance criteria use EARS form (`WHEN / IF / WHILE ... THE SYSTEM SHALL ...`).

---

## Glossary

| Term | Meaning |
|---|---|
| Site | Public website, route group `(site)`, localised under `en` and `te`. |
| Admin | CRM at `/admin`, route group `(admin)`. |
| Portal | School login area at `/portal` (Phase 4). |
| Staff user | Authenticated user with a role of Owner, Manager, Staff or Delivery. |
| Lead | A row in `quote_requests`. Covers school quotes, notebook quotes, callback requests and "my school is missing" requests. |
| Kit | Class-wise bundle of books and stationery for one school and one academic year. |
| Live kit | Kit whose booklist status is `live`. Only live kits are public. |
| Motion profile | `full`, `lite` or `reduced`. Chosen at runtime from device capability and user preference. |
| TODO_CONTENT | Marker for any content not yet supplied by the business. Must be editable in the admin. |
| Paise | All money is stored as integer paise (₹1 = 100 paise). |
| IST | Asia/Kolkata, UTC+05:30. All business-hour logic uses IST. |

---

## Business facts (single source of truth)

These are the only business facts the build may state. They are seeded into `site_settings` and are editable in the admin. Code falls back to `lib/config/business.ts` only if the DB is unreachable.

| Key | Value |
|---|---|
| Name | Sri Hari Traders |
| Type | Book store, stationery shop, book and ink dealer, supplier to schools |
| Address | Arts College Rd, opposite Venkateswara Theatre, Rameswaram (Sarvakatta / Andhra Kesari Nagar area), Proddatur, Andhra Pradesh 516360 |
| Phone | 098480 18193 (E.164: +919848018193). Same number on WhatsApp. |
| Hours | Mon to Sat 07:00–14:30 and 16:00–21:30; Sun 09:00–13:30 (IST) |
| Google rating | 4.4 from 138 reviews. Shown as "4.4 on Google". Config value. |
| Existing domain | sriharitraders.com |
| Payments | Offline only: paid at the shop. No online payment in v1. |
| Retail lines | Competitive exam books, school and college textbooks, English and grammar books, novels, notebooks, general stationery |
| B2B | Transport and supply of books to schools; publisher textbooks class by class; government textbooks |
| Differentiator | Custom notebooks for schools (logo, size, ruling, cover) |
| Delivery | To schools and homes |
| Publishers named in brief | Oxford, Orange (as examples of publisher textbooks supplied; "and many others") |

Everything else (prices, school names, more publishers, photos, booklists, years in business, counts, GST number, testimonials, About story) is `TODO_CONTENT`.

---

## Assumptions

Each is a decision made to keep moving. All are reversible. Items needing confirmation are repeated in Open Questions.

**Status:** A1 to A22 approved by the client. A6 is pending owner confirmation of same-day delivery; if confirmed, add a "SAME-DAY DELIVERY" stamp.

- **A1 Locale URLs.** English is the default at `/` with no prefix; Telugu lives under `/te/...` (next-intl `localePrefix: 'as-needed'`). No automatic Accept-Language redirect; the toggle sets a `NEXT_LOCALE` cookie and switches to the same path in the other locale. Slugs are English in both locales.
- **A2 Admin language.** The admin UI chrome is English only. Every content field that appears on the public site has side-by-side English and Telugu inputs.
- **A3 Telugu copy.** UI strings will be translated by the build team as a first draft and flagged `needs_review` for a native speaker. The Telugu address is drafted and flagged likewise.
- **A4 Basic shop in Phase 1.** Phase 1 ships a basic public `/shop` (category listing, product page, "Ask on WhatsApp"). It proves the "admin adds a product, site updates in seconds" criterion. Full search, filters, cart and checkout arrive in Phase 3.
- **A5 Home kit finder in Phase 1.** The kit-finder section and its animation are built in Phase 1 against real data. With no live kits yet, it shows the empty state ("Can't find your school? Tell us on WhatsApp"). The assemble animation is exercised with real kits in Phase 2.
- **A6 Stamp badges.** Stamps only state facts from the brief or admin-flagged facts. "SAME-DAY DELIVERY" is **not** used, because same-day delivery is not a stated fact. Defaults: "SCHOOL SUPPLY", "CUSTOM NOTEBOOKS", "HOME DELIVERY". "NEW EDITION" appears only on products flagged as new edition.
- **A7 Publishers.** Oxford and Orange are seeded as names only, presented as "Publishers we stock", never as "partners". No third-party logos until the owner confirms the right to use them; the marquee renders text wordmarks until logos are uploaded.
- **A8 Testimonials.** None are fabricated. Seeded placeholder rows are unpublished. In production the section is hidden while zero testimonials are published. In development and preview builds placeholders render with a visible TODO_CONTENT marker.
- **A9 TODO_CONTENT visibility.** Placeholders render with a dashed marker outside production. A `pnpm content:check` script lists every published record containing `TODO_CONTENT` before launch (warning, not a build failure).
- **A10 Leads table.** School quotes, notebook quotes, contact-page callbacks and "missing school" requests all go into `quote_requests` with a `source` field, so staff work one pipeline.
- **A11 Prices.** `products.mrp_paise` and `products.price_paise` are the public retail prices. School-specific rates live in `product_prices` (school-scoped RLS). Cost price lives in `product_costs` (staff with `costs.read` only). This keeps school rates and cost out of any anon-readable table.
- **A12 Server-side writes for public forms.** Anonymous users never insert into tables or storage directly. Public forms post to server actions that validate, rate-limit, verify Turnstile, then write with the service role. Uploads use short-lived signed upload URLs into a private bucket.
- **A13 Admin writes use the user's session.** Admin server actions use the signed-in user's Supabase client so RLS and the audit trigger see the real `auth.uid()`. The service role is reserved for public form writes, webhooks and user invites.
- **A14 Phone OTP.** Email + password ships first. Phone OTP is built behind a feature flag because Indian SMS OTP needs a DLT-registered sender (see Open Questions).
- **A15 Notebook PDF logos.** PNG and SVG logos get a live preview on the cover mockup. PDF logos are accepted but show a file chip ("Preview after review"), to avoid shipping a PDF renderer to phones.
- **A16 CSP.** Public pages are statically cached (ISR), so they use a static CSP header. Nonce-based CSP would force dynamic rendering on every public page. Admin pages are dynamic and use a nonce-based CSP.
- **A17 Schema rollout.** The full schema is designed now (design.md). Tables are migrated in the phase that first uses them, so each migration stays reviewable.
- **A18 Version pinning.** The stack uses the latest stable versions at install time. If Next.js is 16+, request interception lives in `proxy.ts` (renamed from `middleware.ts`) and caching uses Cache Components (`'use cache'`, `cacheTag`); otherwise `middleware.ts` and `unstable_cache`. The data layer hides this behind one helper.
- **A19 Framer Motion.** Framer Motion is published as `motion` (`motion/react`). That package is used.
- **A20 GSAP plugins.** GSAP plugins including SplitText are free to use. A small in-house `splitText` util is still written as a fallback and for server-safe markup.
- **A21 Analytics.** Vercel Analytics for page views. Custom events go to our own cookieless `analytics_events` endpoint, and also to Vercel custom events when the plan supports them.
- **A22 Package manager.** pnpm.

---

## Phase 0: Foundation

### R1. Repository, tooling and CI

**User story:** As a developer, I want a consistent, typed, linted repo with CI, so that every change is checked the same way.

1. THE SYSTEM SHALL be one Next.js App Router project in TypeScript `strict` mode, with `noUncheckedIndexedAccess` enabled.
2. THE SYSTEM SHALL provide ESLint (Next + TypeScript + jsx-a11y rules) and Prettier (with the Tailwind class-sorting plugin).
3. WHEN a developer commits, THE SYSTEM SHALL run lint-staged (ESLint fix + Prettier) through a Husky pre-commit hook.
4. THE SYSTEM SHALL provide scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test` (Vitest), `test:e2e` (Playwright), `lhci`, `db:types`, `db:reset`, `content:check`.
5. WHEN a push or pull request reaches GitHub, THE SYSTEM SHALL run CI: install, lint, typecheck, unit tests, build; and on `main`, a Lighthouse CI job against the production build.
6. THE SYSTEM SHALL validate environment variables at boot with zod, split into server-only and `NEXT_PUBLIC_` sets, and fail fast with a readable message if any required value is missing.
7. THE SYSTEM SHALL ship `.env.example` listing every variable with a one-line description.

### R2. Design tokens and base components

**User story:** As a visitor, I want a warm, premium, consistent look, so that the shop feels trustworthy.

1. THE SYSTEM SHALL define the colour tokens as CSS variables: `--paper #FAF5E9`, `--paper-2 #F2EAD6`, `--ink #1B2A5C`, `--ink-deep #121C40`, `--highlight #FFD84D`, `--margin-red #D6453D`, `--whatsapp #25D366`, plus an ink-derived neutral scale, and expose them as Tailwind theme colours.
2. THE SYSTEM SHALL meet WCAG AA contrast for all text-on-background token pairs used, verified by a unit test that computes contrast ratios.
3. IF `--whatsapp` or `--highlight` is used as a background for text, THEN THE SYSTEM SHALL use `--ink-deep` text on it (white on #25D366 fails AA).
4. THE SYSTEM SHALL load Poppins (700, 800), Inter (variable), Noto Sans Telugu and Caveat via `next/font` with `display: swap` and subsetting. Noto Sans Telugu SHALL only be preloaded on the `te` locale.
5. WHILE the locale is `te`, THE SYSTEM SHALL scale Telugu body text to ~1.08x and increase line-height.
6. THE SYSTEM SHALL use fluid `clamp()` type sizes for headings.
7. THE SYSTEM SHALL provide site components: Button (primary ink, highlighter, WhatsApp, ghost), Card (paper texture, offset shadow), Tag, PriceChip, Stepper, Modal/Drawer, Toast, Skeleton, Stamp, HighlighterText, RuledBackground, TornDivider, TapeDivider.
8. THE SYSTEM SHALL install shadcn/ui primitives under `components/ui` for the admin. The public site SHALL NOT import admin-only components.

### R3. Internationalisation (en / te)

**User story:** As a Telugu-speaking parent, I want to read the whole site in Telugu with one tap.

1. THE SYSTEM SHALL support locales `en` (default) and `te` via next-intl, with URLs per A1.
2. WHEN the visitor taps the language toggle, THE SYSTEM SHALL navigate to the same page in the other locale, keep scroll position at top, and persist the choice in a cookie.
3. THE SYSTEM SHALL keep UI strings in `messages/en.json` and `messages/te.json` with identical key sets, enforced by a unit test.
4. WHEN a DB content field's Telugu value is empty, THE SYSTEM SHALL render the English value. The `<html lang>` stays `te`, and the fallback element gets `lang="en"`.
5. THE SYSTEM SHALL set `<html lang>` per locale and emit `hreflang` alternates (`en`, `te`, `x-default`) on every public page.
6. THE SYSTEM SHALL format numbers, prices (₹, Indian digit grouping), dates and times per locale in IST.

### R4. Layout shell

**User story:** As any visitor, I want consistent navigation and quick ways to call or WhatsApp the shop.

1. THE SYSTEM SHALL render a sticky header with logo, primary nav, search entry, EN/తెలుగు toggle and WhatsApp button.
2. WHILE the viewport is below the `md` breakpoint, THE SYSTEM SHALL show a sticky bottom bar with Call (`tel:`), WhatsApp and Find My Kit, respecting the iOS/Android safe-area inset.
3. THE SYSTEM SHALL render a footer with address, hours with live status, map link, quick links, publishers, and a GST number field (hidden while empty).
4. THE SYSTEM SHALL render a thin highlighter-coloured scroll progress bar in the header.
5. THE SYSTEM SHALL provide a skip-to-content link as the first focusable element.

### R5. Database, auth and admin protection (foundation)

**User story:** As the owner, I want the admin locked down from day one.

1. THE SYSTEM SHALL manage the database with Supabase CLI migrations in `supabase/migrations`, plus `supabase/seed.sql` containing only brief facts and TODO_CONTENT placeholders.
2. THE SYSTEM SHALL enable RLS on every table in `public`, with a CI check (SQL test) that fails if any table lacks RLS.
3. THE SYSTEM SHALL generate TypeScript types from the schema into `lib/supabase/database.types.ts`.
4. WHEN an unauthenticated request hits `/admin/*` (except `/admin/login`), THE SYSTEM SHALL redirect to `/admin/login?next=<path>`.
5. WHEN an authenticated user without a staff role requests `/admin/*`, THE SYSTEM SHALL return 403 and sign them out of the admin.
6. THE SYSTEM SHALL disable public sign-up. Staff accounts are created only by invite.
7. THE SYSTEM SHALL serve all admin routes with `X-Robots-Tag: noindex, nofollow`, a `noindex` meta tag, and exclude them from `robots.txt` and the sitemap.

**Phase 0 exit criteria:** app boots; language toggle works on the shell; `/admin` redirects anonymous users and blocks non-staff; CI green; Lighthouse run recorded.

---

## Phase 1: Public site v1 + Admin basics

### R6. Motion system

**User story:** As a visitor, I want the site to feel smooth and crafted, without it being slow on my phone.

1. THE SYSTEM SHALL compute a motion profile on the client:
   - `reduced` WHEN `prefers-reduced-motion: reduce` matches;
   - `lite` WHEN any of: `navigator.hardwareConcurrency <= 4`, `navigator.deviceMemory <= 4`, `connection.saveData === true`, or `connection.effectiveType` is `2g`/`3g`/`slow-2g`;
   - `full` otherwise.
2. WHILE the profile is `full`, THE SYSTEM SHALL enable Lenis smooth scroll synced to GSAP's ticker and ScrollTrigger. WHILE `lite` or `reduced`, THE SYSTEM SHALL use native scroll.
3. WHILE the profile is `reduced`, THE SYSTEM SHALL replace all motion with opacity fades of ≤200ms and disable parallax, pinning, marquee auto-scroll, cursor and magnetic effects.
4. WHILE the profile is `lite`, THE SYSTEM SHALL keep reveals and highlighter swipes but disable pinned scenes (render them as stacked static steps), mouse parallax, custom cursor and scroll-velocity marquee effects.
5. THE SYSTEM SHALL animate only `transform`, `opacity`, `clip-path` and SVG `stroke-dashoffset`.
6. THE SYSTEM SHALL lazy-load each section's animation code when the section comes within one viewport of the screen, and kill its ScrollTriggers and tweens on unmount.
7. THE SYSTEM SHALL render every animated section's content fully visible and readable without JavaScript.
8. WHERE the device has a fine pointer and hover, and the profile is `full`, THE SYSTEM SHALL show a custom cursor (dot that grows into a pencil over interactive elements) and magnetic hover on primary buttons. The native cursor SHALL remain for text inputs.
9. WHEN navigating between public routes, THE SYSTEM SHALL play a short ink-bleed/paper-wipe transition (≤450ms) using the View Transitions API where supported, falling back to a fade.

### R7. Preloader

1. WHEN a visitor loads the home page for the first time in a browser session and the profile is `full`, THE SYSTEM SHALL show a preloader where the logo draws in as a pen-stroke SVG then slides away, total ≤1s.
2. IF the visitor has seen it before (session flag), the profile is not `full`, or JS is unavailable, THEN THE SYSTEM SHALL not show it.
3. THE SYSTEM SHALL render the hero beneath the preloader from first paint so the preloader does not delay LCP.

### R8. Home page

**User story:** As a parent or school admin landing on the site, I want to see within seconds what the shop does and where to go next.

Sections in order: Hero with two doors → Kit finder → Trust strip → Custom notebooks scroll story → For Schools in 3 steps → Publishers marquee → Categories → Testimonials → Visit the shop → Final CTA.

1. **Hero.** THE SYSTEM SHALL render the headline as server HTML, reveal it line by line with a CSS mask-rise that starts at first paint (no JS dependency), and draw a highlighter swipe under the key phrase. Two large doors, "I'm a Parent" (→ kit finder / shop) and "I'm a School" (→ /schools), SHALL expand on hover/focus.
2. **Hero parallax.** WHILE profile is `full`, floating 2D stationery cut-outs (book, pencil, notebook, ruler) SHALL drift with scroll and, on fine pointers, with the mouse.
3. **Kit finder section.** THE SYSTEM SHALL offer school (searchable) → class selection from live kits. WHEN a kit is chosen, book covers SHALL fly into a stack and the total SHALL count up. WHEN no live kits exist or the school is missing, THE SYSTEM SHALL show "Can't find your school? Tell us on WhatsApp" with a prefilled message.
4. **Trust strip.** THE SYSTEM SHALL show "4.4 on Google" (rating and review count from settings, linked to the Maps listing), publishers stocked, and delivery to schools and homes. The rating SHALL count up on reveal.
5. **Custom notebooks story.** WHILE profile is `full`, THE SYSTEM SHALL pin the section and, tied to scroll progress: change the cover colour, stamp a placeholder school logo onto it, morph ruling and page count, and reveal callouts. WHILE `lite`/`reduced`, the same content SHALL render as static steps.
6. **For Schools in 3 steps.** WHEN the section enters view, a dashed connecting line SHALL draw and the three icons SHALL animate in sequence.
7. **Publishers marquee.** THE SYSTEM SHALL run an infinite, seamless marquee of publisher wordmarks/logos, pause on hover and focus, and scale speed with scroll velocity (`full` only). WHILE `reduced`, it SHALL render as a static wrapped list.
8. **Categories.** THE SYSTEM SHALL show category cards with hover tilt (fine pointer, `full`) and an image zoom-reveal.
9. **Testimonials.** Per A8.
10. **Visit the shop.** THE SYSTEM SHALL show the map (facade image; the real embed loads on interaction), address, directions link, hours, live open/closed status (R9) and shop photos. The map pin SHALL drop in with a bounce.
11. **Final CTA.** THE SYSTEM SHALL show WhatsApp and Call buttons.
12. **Footer wordmark.** THE SYSTEM SHALL show a large outlined "Sri Hari Traders" wordmark that fills with ink as it scrolls into view.
13. THE SYSTEM SHALL source all home copy, banners and announcements from `content_blocks` (bilingual), editable in the admin.

### R9. Live open/closed status

**User story:** As a walk-in customer, I want to know if the shop is open right now.

1. THE SYSTEM SHALL compute status from weekly hours and date overrides in IST, regardless of the visitor's device time zone.
2. THE SYSTEM SHALL output one of: `open` (with closing time), `closing_soon` (≤30 min to close), `closed` (with next opening day and time), `holiday` (with override note).
3. WHEN a date override exists for today in IST, THE SYSTEM SHALL use it instead of the weekly schedule.
4. THE SYSTEM SHALL render the status on the client after hydration (avoiding a stale cached value), show a placeholder of identical size before that (no CLS), and refresh it every 60 seconds.
5. WHILE status is `open` or `closing_soon`, THE SYSTEM SHALL show a pulsing dot (static under `reduced`).

### R10. For Schools page `/schools`

**User story:** As a school principal, I want to understand what Sri Hari Traders supplies and request a quote in under two minutes.

1. THE SYSTEM SHALL present: booklist supply, class-wise kits, custom notebooks, delivery, and "flexible credit terms" (wording only, no numbers), plus how it works (3 steps), what we supply, delivery coverage (TODO_CONTENT), and an FAQ accordion from `faqs`.
2. THE SYSTEM SHALL provide a quote form with: school name*, contact person*, role*, phone* (Indian mobile), email (optional), approximate student strength, classes (multi-select), needs (checkboxes: textbooks, notebooks, stationery, uniform-adjacent items), message, and booklist upload (PDF/JPG/PNG/WebP, ≤10 MB, up to 5 files).
3. THE SYSTEM SHALL validate with the same zod schema on client and server.
4. WHEN the form is submitted successfully, THE SYSTEM SHALL create a lead (`source = school_form`, `status = new`) with attachments, email the admin via Resend, show a success state with a reference code, and offer a "Also send on WhatsApp" link prefilled with the reference and key details.
5. IF the email provider fails, THEN THE SYSTEM SHALL still save the lead, record the failed notification for retry, and show success to the visitor.
6. THE SYSTEM SHALL NEVER display school pricing on this page.
7. THE SYSTEM SHALL show a "School login" CTA that points to `/portal` and, until Phase 4, says the portal is coming and invites WhatsApp contact.

### R11. Custom Notebooks page `/notebooks`

**User story:** As a school administrator, I want to design a branded notebook and see a rough price before asking for a quote.

1. THE SYSTEM SHALL load configurator options from `notebook_options` (admin-defined): size (A4, A5, B5, custom), pages, ruling (single line, double line, four line, square, blank, graph), cover (with colours), binding.
2. WHEN `custom` size is chosen, THE SYSTEM SHALL ask for width and height in mm within admin-set bounds.
3. WHEN a PNG or SVG logo is uploaded, THE SYSTEM SHALL composite it on the cover mockup in real time, client-side, without sending the file to the server until submit. PDF per A15.
4. WHEN options and quantity change, THE SYSTEM SHALL compute an estimated price range from `notebook_price_rules`, and show "Estimate only. Final price confirmed in your quote."
5. IF no price rule matches, THEN THE SYSTEM SHALL hide the estimate and show "We'll quote this for you".
6. WHEN submitted, THE SYSTEM SHALL create a lead (`source = notebook_configurator`) with the full spec JSON, estimate, contact details and logo file, through the same pipeline as R10.4–R10.5.
7. THE SYSTEM SHALL show a gallery of past custom notebooks from `notebook_gallery` (hidden while empty in production).

### R12. Basic shop (per A4)

1. THE SYSTEM SHALL list published products at `/shop` and `/shop/category/[slug]`, paginated, with cover, title, author, publisher, retail price, and stock badge.
2. THE SYSTEM SHALL render product pages at `/shop/[slug]` with gallery, ISBN, edition, publisher, class, board, language, bilingual description, related items, share button, and schema.org `Product` + `BreadcrumbList` JSON-LD.
3. THE SYSTEM SHALL show "Ask on WhatsApp" with a prefilled catalogue-enquiry message in place of Add to cart.
4. THE SYSTEM SHALL never expose cost price or school prices to the public.

### R13. Publishers, About, Contact

1. THE SYSTEM SHALL render `/publishers` as a logo/wordmark grid and `/publishers/[slug]` listing that publisher's published products.
2. THE SYSTEM SHALL render `/about` from `content_blocks` (TODO_CONTENT story, team/shop photos, values) and SHALL NOT state founding years or numbers unless provided.
3. THE SYSTEM SHALL render `/contact` with map, address, phone, WhatsApp, hours with live status, directions link and a callback request form (name*, phone*, preferred time, message) that creates a lead with `source = callback`.

### R14. WhatsApp integration

1. THE SYSTEM SHALL provide `buildWhatsAppLink({ phone, message })` that normalises Indian numbers to `91XXXXXXXXXX` and returns `https://wa.me/<number>?text=<encoded>`.
2. THE SYSTEM SHALL provide bilingual message templates: kit enquiry, quote request, catalogue item enquiry, order status, payment reminder, missing school.
3. THE SYSTEM SHALL read the WhatsApp number from `site_settings`.
4. THE SYSTEM SHALL route outbound notifications through a server-side `NotificationService` interface with an email channel now and a WhatsApp Business API channel slot (Interakt/WATI) for later.
5. WHEN a WhatsApp CTA is clicked, THE SYSTEM SHALL record a `whatsapp_click` event with the template name and page.

### R15. Utility pages

1. THE SYSTEM SHALL provide `/privacy`, `/terms`, `/refunds` (content from `content_blocks`, TODO_CONTENT drafts), on-brand animated 404 and 500 pages, `sitemap.xml` and `robots.txt`.
2. THE SYSTEM SHALL show a cookie/consent notice that explains we use only essential and cookieless analytics, dismissible and remembered.
3. Order-tracking lookup is deferred to Phase 3.

### R16. SEO and structured data

1. THE SYSTEM SHALL emit `LocalBusiness` + `BookStore` JSON-LD with NAP, geo (TODO_CONTENT coordinates), opening hours, phone, `sameAs` (Google Business link), and `aggregateRating` from settings.
2. THE SYSTEM SHALL emit `Product`, `BreadcrumbList` and `FAQPage` JSON-LD where relevant.
3. THE SYSTEM SHALL set metadata via the Metadata API: title template, description, canonical, hreflang, Open Graph and Twitter cards, and dynamic OG images (`opengraph-image.tsx`) for home, product and publisher pages.
4. THE SYSTEM SHALL generate `sitemap.xml` from published products, categories, publishers and static pages, both locales, with `lastModified`.

### R17. Accessibility

1. THE SYSTEM SHALL meet WCAG 2.2 AA: visible focus rings (highlighter outline on ink), full keyboard operation, focus targets ≥24×24 px, labels and error messages tied to inputs, ARIA for custom widgets (combobox, accordion, stepper, tabs, kanban).
2. THE SYSTEM SHALL require alt text (EN, TE optional) for every uploaded image in the admin.
3. THE SYSTEM SHALL pass axe checks with zero serious or critical violations on key public pages in Playwright.

### R18. Performance

1. THE SYSTEM SHALL score ≥90 in Lighthouse mobile for Performance, Accessibility, Best Practices and SEO on `/`, `/schools`, `/notebooks`, `/shop/[slug]`.
2. THE SYSTEM SHALL keep mobile LCP < 2.5 s and CLS < 0.05 in those runs.
3. THE SYSTEM SHALL keep first-load JS for `/` under 170 KB gzip, excluding lazily loaded animation chunks, checked by a bundle-size script in CI.
4. THE SYSTEM SHALL serve images via `next/image` (AVIF/WebP), with explicit dimensions and blur placeholders.
5. THE SYSTEM SHALL serve public pages via ISR/cached data with tag-based invalidation.

### R19. Security

1. THE SYSTEM SHALL validate every input with zod on the server, regardless of client validation.
2. THE SYSTEM SHALL rate-limit public form submissions per hashed IP and per phone (defaults: 5 per 10 min per IP, 3 per hour per phone).
3. THE SYSTEM SHALL protect public forms with a honeypot field, a minimum fill time (3 s), and Cloudflare Turnstile verified server-side.
4. THE SYSTEM SHALL rely on Next.js server-action origin checks for CSRF, with `serverActions.allowedOrigins` set to the production domains.
5. THE SYSTEM SHALL set security headers: CSP (per A16), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `frame-ancestors 'none'`.
6. THE SYSTEM SHALL keep secrets server-only, mark server modules with `server-only`, and never log PII or secrets.
7. WHEN a file is uploaded, THE SYSTEM SHALL enforce size and type at the bucket, sniff magic bytes server-side before accepting it, sanitise SVGs, store it privately, and serve it only through short-lived signed URLs with `Content-Disposition: attachment` (images may be inline in admin).

### R20. Admin authentication and roles

**User story:** As the owner, I want each staff member to see only what their job needs.

1. THE SYSTEM SHALL support email + password sign-in, password reset, and invite-based account creation. Phone OTP per A14.
2. THE SYSTEM SHALL support roles Owner, Manager, Staff, Delivery with the permission matrix in design.md.
3. THE SYSTEM SHALL enforce permissions in three layers: proxy (session present), server layout/actions (`requirePermission`), and RLS.
4. WHERE the user is Owner, THE SYSTEM SHALL allow enrolling TOTP 2FA (Supabase MFA) and, once enrolled, require it (AAL2) for admin access.
5. ONLY Owner SHALL edit roles, perform bulk price edits, and hard-delete records. Others archive.

### R21. Admin shell and dashboard

1. THE SYSTEM SHALL provide its own layout (sidebar, top bar, command palette), separate from the public site, with light/dark toggle.
2. THE SYSTEM SHALL support keyboard shortcuts: `/` focus search, `n` new item in the current module, `g` then a letter to jump modules, `?` shortcut help.
3. The Phase 1 dashboard SHALL show pending leads by status, follow-ups due today, low-stock products, recent activity (audit log), and quick actions. Order and sales widgets appear as "Available in Phase 3" placeholders.
4. THE SYSTEM SHALL use skeletons for loading and optimistic updates for inline edits, with rollback and a toast on error.

### R22. Admin: Products

1. THE SYSTEM SHALL list products in a TanStack Table with search, filters (category, publisher, class, board, status, stock), sorting, pagination and bulk actions (publish, unpublish, archive; Owner: bulk price edit, delete).
2. THE SYSTEM SHALL create/edit: title EN/TE, slug (auto, editable, unique), authors, publisher, ISBN-13 (checksum-validated; ISBN-10 converted), edition, new-edition flag, class, board, language, category, MRP, retail price, cost price (permission-gated), stock (read-only, from movements), reorder level, images (multiple, drag-reorder, crop, alt text), description EN/TE, SEO title/description, visibility (draft/published/archived, featured).
3. WHEN an ISBN is entered, THE SYSTEM SHALL warn if it already exists and offer to open that product, and MAY prefill title/author/publisher from Open Library when the owner enables it.
4. THE SYSTEM SHALL support duplicate product and archive.
5. THE SYSTEM SHALL import products from CSV with a dry-run preview showing row-level errors before commit, and export the filtered list to CSV. Excel import/export is added in Phase 3.
6. WHEN a product is saved, THE SYSTEM SHALL revalidate the affected public pages (product, its category, publisher, shop list, sitemap) so changes appear within 5 seconds.

### R23. Admin: Categories, Publishers, Boards, Classes

1. THE SYSTEM SHALL provide CRUD with EN/TE names, slug, logo/image (where applicable), active flag and drag ordering.
2. THE SYSTEM SHALL prevent deleting a record referenced by products; offer deactivate instead.

### R24. Admin: Leads pipeline

**User story:** As the manager, I want every enquiry in one board so nothing gets missed.

1. THE SYSTEM SHALL show leads as a kanban with columns New, Contacted, Quoted, Negotiating, Won, Lost, with drag-and-drop (and keyboard-accessible move menu), plus a table view.
2. EACH lead SHALL show source, reference, contact details, school details, needs, full notebook spec (rendered, with logo preview), attachments (signed URLs), notes timeline, assignee, follow-up date.
3. THE SYSTEM SHALL support adding notes, attachments, assigning staff, setting follow-up reminders (listed on the dashboard and highlighted when overdue).
4. THE SYSTEM SHALL offer one-click WhatsApp reply templates prefilled with the lead's name and reference.
5. WHEN a new lead arrives, THE SYSTEM SHALL update the open board in real time (Supabase Realtime).
6. "Convert to order" SHALL be visible but disabled with "Available in Phase 3".

### R25. Admin: Content and Settings

1. THE SYSTEM SHALL edit content blocks for home sections, banners, announcements, About, legal pages, testimonials, FAQs, shop photos and publisher logos, with English and Telugu fields side by side and a "Telugu missing" indicator.
2. THE SYSTEM SHALL edit settings: phone, WhatsApp number, address (EN/TE), weekly hours, date overrides (holidays / special hours), Google rating value, review count, Maps URL, Business Profile URL, GST number, email recipients for alerts.
3. WHEN content or settings are saved, THE SYSTEM SHALL revalidate the affected tags so the public site updates within 5 seconds.
4. THE SYSTEM SHALL provide a "Preview" link that opens the public page.

### R26. Audit log

1. THE SYSTEM SHALL record every insert, update and delete on admin-managed tables: table, record id, action, changed fields (old/new), actor, timestamp.
2. THE SYSTEM SHALL show the audit log to users with `audit.read`, filterable by table, actor and date.
3. THE SYSTEM SHALL make audit rows append-only (no update/delete for any role).

### R27. Notifications

1. WHEN a lead is created, THE SYSTEM SHALL email the configured admin recipients via Resend with a summary and an admin deep link (no attachments; links only).
2. THE SYSTEM SHALL store every notification attempt in `notifications` with status and error, and allow retry from the admin.
3. THE SYSTEM SHALL keep editable notification templates (subject/body, EN) for the Phase 1 events.

### R28. Analytics

1. THE SYSTEM SHALL record cookieless events: `kit_finder_used`, `whatsapp_click`, `quote_submitted`, `notebook_configured`, `call_click`, `language_switched`, with page, locale and non-PII props.
2. THE SYSTEM SHALL not store IP addresses or user agents with events.

### R29. Testing

1. THE SYSTEM SHALL unit-test pure logic with Vitest, including property-based tests (fast-check) for: open-status computation, WhatsApp link building, phone normalisation, ISBN validation/conversion, money formatting, notebook estimate, i18n fallback, permission checks.
2. THE SYSTEM SHALL include RLS tests (SQL, run against the local Supabase) proving anon cannot read cost/school prices, unpublished products, leads or audit logs, and that Staff cannot delete.
3. THE SYSTEM SHALL include Playwright flows in Phase 1: notebook quote, admin login, product edit (kit finder and checkout come in Phases 2 and 3).

**Phase 1 exit criteria:** an admin adds a product and edits homepage content, and the public site reflects both within seconds; a quote submitted on the site appears in the CRM and sends an email; Lighthouse mobile ≥90 on the pages in R18.1.

---

## Phases 2 to 4 (outline; detailed before each phase starts)

### Phase 2: Kits
- **R30 Schools module:** profile, slug, contacts, address, board, strength per class, credit-terms notes, active flag, linked portal users (placeholder until Phase 4).
- **R31 Booklists and kits:** per school × class × academic year; items with compulsory/optional and quantity; kit price auto-sum with manual override; statuses Draft → Verified → Live; copy last year's list; per-school kit availability flag.
- **R32 Public kit finder `/kits` and deep links `/kits/[school]/[class]`:** searchable school, class, kit list with covers and total, optional toggles, quantities, extra-stationery upsell; Reserve and pay at shop; Order on WhatsApp (prefilled); printable PDF kit list; Buy online disabled until Phase 3.
- **R33 SEO:** class-wise and location landing pages generated from live kits and data (e.g. "Class 10 books Proddatur").
- **Exit:** an admin builds and verifies a kit for a school/class, sets it Live, and it appears in the finder and via its deep link.

### Phase 3: Commerce (parked, out of v1 scope)
- **R34 Catalogue search and filters:** Postgres FTS + pg_trgm (title, author, ISBN, publisher, Telugu), typo tolerance, facets, sort.
- **R35 Cart and checkout:** guest checkout, address, delivery vs pickup, Razorpay (UPI, cards, netbanking), server-created orders, signature-verified idempotent webhooks (`payment.captured`, `payment.failed`), confirmation page, email + WhatsApp link.
- **R36 Orders:** statuses Placed → Confirmed → Packed → Out for delivery → Delivered / Cancelled; invoice, delivery challan, packing slip PDFs with GST placeholders; assign delivery person; convert lead to order.
- **R37 Inventory:** movements with reasons, low-stock alerts, simple purchase entry, edition-change flag.
- **R38 Payments and ledger:** Razorpay sync, offline receipts (cash/UPI/cheque), school-wise outstanding and ageing, WhatsApp reminders.
- **R39 Order tracking lookup** (order ref + phone).
- **R40 Customers module:** parents and schools, history, notes, tags.
- **Exit:** a test order is placed, paid in Razorpay test mode, tracked and invoiced end to end.

### Phase 4: School portal and reports
- **R41 Portal auth:** admin-invited school users (email / phone OTP), scoped to one school by RLS.
- **R42 Portal dashboard:** class-wise booklists, editable strengths, place/repeat orders, order timeline, invoices, outstanding balance, payment links, delivery tracking, school rates (only here).
- **R43 Reorder last year's list in one click.**
- **R44 Reports:** sales by period/category/publisher/school, top sellers, dead stock, outstanding; CSV/Excel export.
- **R45 Delivery proof:** photo/signature upload by Delivery role.
- **Exit:** a test school logs in, sees only its own data and rates, and reorders last year's list.

### Final
- Playwright for all 5 critical flows (kit finder, notebook quote, checkout, admin login, product edit) green in CI.
- README: setup, env vars, deployment, domain redirect, admin guide.

---

## Open questions

Blocking for Phase 0:

1. **npm registry access.** `npm view next` returns `403 Forbidden` from this machine (registry.npmjs.org). *Client is fixing registry access. Task 0.1 starts only after the client confirms.*
2. **Supabase environment.** *Answered: hosted project (free tier), no local Docker. Client creates it and adds keys to `.env.local`.* DB tests (pgTAP) run in CI, where the runner has Docker.
3. **Git remote.** *Answered: private GitHub repo `sri-hari-traders`. Remote URL still to be supplied.*

Owner to confirm:

- **Same-day delivery** (affects A6 stamp).
- **Admin language:** English only for v1 (A2 confirmed).
- **Telugu:** build team drafts, client reviews (A3 confirmed; also answers Q8).

Priority content to collect from the shop: Q9 (publishers they are happy to show), Q10 (photos), Q11 (logo), Q13 (notebook price table). The rest can wait.

Needed before Phase 1 launch:

4. **Domain plan.** Will the new site replace `sriharitraders.com` (DNS moved to Vercel) or live on a new domain with `sriharitraders.com` redirecting? Please share the old site's main URLs for 301 mapping.
5. **Google Maps listing URL and Business Profile link**, plus exact shop coordinates.
6. **Resend sending domain.** Can we add DNS records to `sriharitraders.com`? Which email addresses receive lead alerts?
7. **Cloudflare Turnstile** site/secret keys (free; needs a Cloudflare account).
8. **Telugu review.** Who can review Telugu UI strings and the Telugu address?
9. **Publisher logos.** Do you have permission to display Oxford, Orange and other publisher logos? Until confirmed, names are shown as text.
10. **Photography.** Shop, shelves, notebooks, team photos. Until supplied, illustrated placeholders are used.
11. **Logo.** Is there an existing logo (vector)? The pen-stroke preloader needs an SVG path; otherwise a typographic wordmark is designed.
12. **Phone OTP.** Do you have a DLT-registered SMS sender (needed for Indian OTP SMS), or should admin use email + password only for now?
13. **Notebook options and price table.** Real sizes, page counts, covers, bindings and per-unit price ranges by quantity.
14. **Upload scanning.** Is a third-party malware scan required for uploaded files, or are type sniffing, private storage and attachment-only download enough for v1?
15. **Vercel plan.** Hobby or Pro? Custom analytics events and some limits differ.
