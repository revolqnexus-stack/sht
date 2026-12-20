# Design: Sri Hari Traders Website + Admin CRM

References: requirements.md (R-numbers, A-numbers).

---

## 1. Architecture overview

```
                 ┌──────────────────────────── Vercel ────────────────────────────┐
 Browser ──────► │ proxy.ts (next-intl routing for site, Supabase session for     │
                 │           /admin and /portal, security headers, CSP nonce      │
                 │           for admin)                                            │
                 │                                                                 │
                 │  app/[locale]/(site)/*   Server Components, ISR + cache tags    │
                 │  app/(admin)/admin/*     Dynamic, session-bound, noindex         │
                 │  app/(portal)/portal/*   Phase 4                                 │
                 │  app/api/*               events, webhooks (Phase 3)              │
                 │                                                                 │
                 │  Server Actions ─┬─ public forms → validate → rate-limit →      │
                 │                  │   Turnstile → service-role write → notify     │
                 │                  └─ admin mutations → user session (RLS) →       │
                 │                      audit trigger → revalidateTag               │
                 └───────────────┬──────────────────────────────┬─────────────────┘
                                 │                              │
                        Supabase (Postgres + RLS,        Resend (email)
                        Auth, Storage, Realtime)         Razorpay (Phase 3)
                                                         Turnstile (verify)
```

Principles:

- **Server-first.** Pages are Server Components. Client components are leaf "islands" (toggle, forms, animated section enhancers).
- **Static by default for the public site.** Public reads use a cookie-less anon client so pages stay cacheable. Freshness comes from on-demand tag revalidation, not short TTLs.
- **Defense in depth for admin.** Proxy checks the session exists → server layout/actions check permission → RLS enforces it in the database.
- **Two root layouts.** `(site)` and `(admin)` each own their `<html>`. Moving between them is a full page load, which keeps CSS, JS and providers fully separate.

---

## 2. Repository layout

```
.
├─ app/
│  ├─ [locale]/
│  │  ├─ layout.tsx                 # root layout for site: <html lang>, fonts, intl provider
│  │  ├─ (site)/
│  │  │  ├─ layout.tsx              # header, footer, mobile bar, motion providers
│  │  │  ├─ page.tsx                # home
│  │  │  ├─ schools/page.tsx
│  │  │  ├─ notebooks/page.tsx
│  │  │  ├─ shop/page.tsx
│  │  │  ├─ shop/category/[slug]/page.tsx
│  │  │  ├─ shop/[slug]/page.tsx  (+ opengraph-image.tsx)
│  │  │  ├─ publishers/page.tsx, publishers/[slug]/page.tsx
│  │  │  ├─ about/, contact/, privacy/, terms/, refunds/
│  │  │  └─ kits/... (Phase 2)
│  │  ├─ [...rest]/page.tsx         # → notFound() so localized 404 renders
│  │  ├─ not-found.tsx
│  │  └─ error.tsx
│  ├─ (admin)/
│  │  ├─ layout.tsx                 # root layout for admin: own <html>, theme, query client
│  │  └─ admin/
│  │     ├─ login/page.tsx
│  │     ├─ (protected)/layout.tsx  # requireStaff(), sidebar, command palette
│  │     ├─ (protected)/page.tsx    # dashboard
│  │     ├─ (protected)/products/…, publishers/…, categories/…, boards/…, classes/…
│  │     ├─ (protected)/leads/…, content/…, settings/…, users/…, audit/…
│  │     └─ (protected)/notebook-options/…
│  ├─ api/events/route.ts           # analytics ingest (cookieless)
│  ├─ sitemap.ts, robots.ts
│  └─ global-error.tsx
├─ components/
│  ├─ ui/                           # shadcn primitives (admin + shared low-level)
│  ├─ site/                         # header, footer, buttons, cards, motifs
│  │  └─ sections/home/*            # one folder per home section: Section.tsx (server) + Enhancer.tsx (client)
│  ├─ admin/                        # data-table, form fields, i18n-field, image-manager, kanban
│  └─ motion/                       # providers, cursor, magnetic, transition link
├─ lib/
│  ├─ config/business.ts            # brief facts fallback (R business table)
│  ├─ env.ts                        # zod env (server/client)
│  ├─ supabase/{server,browser,public,service,database.types}.ts
│  ├─ data/public/*.ts              # cached, tagged reads
│  ├─ data/admin/*.ts               # session reads for admin
│  ├─ cache/tags.ts                 # tag builders + revalidate helpers
│  ├─ auth/{permissions,guard}.ts
│  ├─ i18n/{routing,request,navigation,localized}.ts
│  ├─ hours/open-status.ts
│  ├─ money.ts, isbn.ts, phone.ts, slug.ts
│  ├─ notebook/estimate.ts
│  ├─ whatsapp/{link,templates}.ts
│  ├─ notifications/{service,channels/email,channels/whatsapp-api,templates}.ts
│  ├─ security/{rate-limit,turnstile,uploads,svg-sanitize,headers}.ts
│  ├─ seo/{metadata,jsonld}.ts
│  ├─ analytics/track.ts
│  ├─ motion/{profile,gsap,lenis,split-text,use-section-motion}.ts
│  └─ validation/*.ts               # shared zod schemas
├─ messages/{en,te}.json
├─ supabase/{config.toml, migrations/, seed.sql, tests/*.sql}
├─ tests/{unit,e2e}/
├─ scripts/{content-check,bundle-size}.ts
├─ proxy.ts (or middleware.ts, see A18)
└─ .github/workflows/ci.yml
```

---

## 3. Routing, rendering and caching

| Area | Rendering | Data client | Invalidation |
|---|---|---|---|
| Public pages | Static + ISR, `generateStaticParams` for both locales and known slugs | `lib/supabase/public.ts`: anon key, no cookies, `persistSession: false` | `revalidateTag` from admin actions; 24 h safety TTL |
| Live open status | Client island, computed in browser from cached hours | — | Hours tag |
| Public forms | Server Actions | `service.ts` (service role, `server-only`) | — |
| Admin | Dynamic (cookies) | `server.ts` (`@supabase/ssr`, user session) + React Query in client tables | Realtime for leads |
| Analytics ingest | Route handler, edge-safe | service role | — |

**Cached read helper.** `lib/data/public/*` functions are wrapped by one helper so the Next caching API (A18) is chosen in one place:

```ts
// lib/cache/cached.ts
export function cachedQuery<A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  key: string[],
  tags: (...args: A) => string[],
): (...args: A) => Promise<R>;
```

**Tag map** (`lib/cache/tags.ts`):

| Tag | Used by | Revalidated when |
|---|---|---|
| `settings` | header, footer, JSON-LD, contact, hours | settings or hours overrides saved |
| `content:<key>` e.g. `content:home.hero` | that section | content block saved |
| `content` | all content | bulk content ops |
| `products` | shop list, sitemap | any product write |
| `product:<slug>` | product page | that product written (old and new slug on rename) |
| `category:<slug>`, `publisher:<slug>` | listing pages | product or meta write affecting them |
| `publishers`, `categories`, `boards`, `classes` | grids, nav, marquee, filters | meta CRUD |
| `faqs`, `testimonials`, `gallery`, `notebook-options` | respective sections | CRUD |
| `kits`, `kit:<school>:<class>` | Phase 2 | booklist status/item changes |

Admin server actions call `revalidateEntity(kind, before, after)`, which works out every affected tag. This meets the "updates within 5 s" requirement (R22.6, R25.3) without polling.

**i18n routing.** `lib/i18n/routing.ts`: `locales: ['en','te']`, `defaultLocale: 'en'`, `localePrefix: 'as-needed'`, `localeDetection: false`. `proxy.ts` runs next-intl only for non-admin, non-portal, non-api paths. DB fields use `<field>_en` / `<field>_te` columns (or `{en, te}` JSON in `content_blocks`). The `localized(row, 'title', locale)` helper returns `{ value, lang }` so fallback text gets `lang="en"` (R3.4).

---

## 4. Design system implementation

- **Tokens.** `app/[locale]/globals.css` defines `:root` variables and maps them with Tailwind's `@theme` (Tailwind v4, CSS-first). Admin has its own `admin.css` with shadcn tokens. The ink palette is reused, but there is no paper texture and dark mode is supported.
- **Contrast pairs** (test-enforced, R2.2): ink/paper, ink/paper-2, paper/ink-deep, ink-deep/highlight, ink-deep/whatsapp, margin-red/paper (large text and icons only), neutral-600/paper for secondary text.
- **Fonts.** `next/font/google` with CSS variables `--font-heading` (Poppins 700/800), `--font-body` (Inter), `--font-telugu` (Noto Sans Telugu, `preload` only for `te`), `--font-hand` (Caveat, `preload: false`). `[lang="te"]` selectors scale size by 1.08 and line-height by +0.1.
- **Fluid type.** `--step--1 … --step-6` defined with `clamp()`. Hero uses `--step-6` (≈40 px mobile → 96 px desktop).
- **Motifs.**
  - `RuledBackground`: CSS `repeating-linear-gradient` (no images) with a margin-red margin line option.
  - `HighlighterText`: an inline `<mark>` with a pseudo-element `scaleX` from 0 to 1. Wrapped highlights use `box-decoration-break: clone`.
  - `Stamp`: SVG circle text on a path, rotated −6° to −12°. The stamp-in animation is scale 1.4 → 1 with opacity, plus a small shake.
  - `TornDivider` / `TapeDivider`: inline SVG masks, 3 variants, `aria-hidden`.
  - Paper texture: one 4 KB tiling WebP noise image at low opacity, applied with `background-image` on cards.
- **Buttons.** Primary (ink bg, paper text), Highlighter (highlight bg, ink-deep text), WhatsApp (whatsapp bg, ink-deep text, WA glyph), Ghost. All have a ≥44 px touch height and a 2 px highlighter focus ring with ink offset.

---

## 5. Motion architecture

```
<MotionProfileProvider>        computes 'full' | 'lite' | 'reduced', sets <html data-motion>
  <SmoothScroll>               Lenis only when 'full'; syncs with gsap.ticker + ScrollTrigger
    <PageTransition>           View Transitions API wrapper; fade fallback
      <CustomCursor/>          'full' + (hover:hover) and (pointer:fine) only; lazy
      {sections}
```

- **Profile detection** (`lib/motion/profile.ts`). Pure function `resolveProfile(signals)` (unit/property-tested) plus a hook that listens for `prefers-reduced-motion` changes. Before hydration, CSS uses `@media (prefers-reduced-motion: reduce)` so reduced users never see motion flash.
- **Section pattern.** Each animated section is split:
  - `Section.tsx` (server): semantic, fully visible markup with `data-anim` hooks.
  - `Enhancer.tsx` (client): loaded via `next/dynamic({ ssr: false })` from a tiny `LazyEnhancer` that mounts only when an IntersectionObserver (`rootMargin: 100% 0px`) fires. The enhancer imports `gsap`/`ScrollTrigger` dynamically, builds its timeline inside `gsap.context(…, ref)`, and calls `ctx.revert()` on unmount. Hidden-before-reveal states are applied **by the enhancer** (`gsap.set`) only after it loads, so content is never stuck invisible.
- **Hero.** Pure CSS keyframes on server HTML: per-line `translateY(110%) → 0` inside `overflow: clip` wrappers, 60 ms stagger, total ≤ 700 ms, starting at first paint. The highlighter swipe is a CSS `scaleX` animation with a 500 ms delay. Floating cut-outs are inline SVGs. Their parallax enhancer loads after `requestIdleCallback`. This keeps LCP independent of JS.
- **Split text** (`lib/motion/split-text.ts`). A server-safe function splits a string into line/word spans with `aria-hidden` duplicates and an `sr-only` original, so screen readers read the sentence once. GSAP SplitText is used client-side for responsive line re-splitting where needed (A20).
- **Notebook story.** One pinned ScrollTrigger (`scrub: 0.6`, `end: +=250%`) driving a timeline: cover `fill` crossfade between admin colours (opacity on stacked layers, no fill animation), logo stamp (scale + rotate), ruling layers crossfade (SVG patterns), page-count counter (text swap on step boundaries), callouts slide-in. The `lite`/`reduced` fallback is the same server markup laid out as 4 static steps (CSS grid), because the enhancer never loads for those profiles.
- **Kit assemble.** Uses `motion` (Framer Motion) `layout` animations: covers move from list positions to a stacked deck with spring transitions, and the total uses an animated number (`useSpring` → `toLocaleString('en-IN')`).
- **Marquee.** Two duplicated tracks animated by `gsap.to(x: -50%)` with `repeat: -1`. `timeScale` is lerped from ScrollTrigger velocity (`full` only), paused on hover/focus-within. Reduced: static flex-wrap.
- **Custom cursor.** A fixed element moved with `transform: translate3d` through `gsap.quickTo`. It switches to the pencil state on `[data-cursor="pencil"], a, button` and is hidden over inputs. It is never mounted on touch.
- **Magnetic buttons.** `pointermove` within the button bounds → `quickTo` x/y at 0.3× offset, reset on leave.
- **Page transitions.** `TransitionLink` wraps `next-intl`'s `Link`. When `document.startViewTransition` exists and the profile isn't `reduced`, it runs navigation inside the transition. CSS `::view-transition-old/new(root)` uses an ink-bleed `clip-path: circle()` from the click point (≤450 ms). Fallback: `template.tsx` fades in (150 ms).
- **Footer wordmark.** SVG text with `stroke` outline, plus a duplicate filled layer revealed with a `clip-path: inset()` scrubbed by scroll.
- **Budget.** GSAP core + ScrollTrigger ≈ 45 KB gzip, Lenis ≈ 4 KB, motion ≈ 30 KB (only kit finder and toasts/drawers). None are in the initial bundle for `/` (R18.3).

---

## 6. Data model

Conventions: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, `updated_at timestamptz` (trigger `set_updated_at`), `created_by uuid references profiles(id)` on admin-authored tables, `sort_order int` where orderable, money as `bigint` paise with `check (>= 0)`, bilingual text as `<field>_en text not null` / `<field>_te text`. Extensions: `pgcrypto`, `pg_trgm`, `unaccent`, `citext`.

### 6.1 Enums

> v1 scope: only `staff_role` (owner, manager, staff) exists in migration 0001. `publish_status` arrives with the catalogue migration, lead enums only if enquiries are built. Payment, order, delivery and stock enums below are parked with Phase 3.


```sql
create type staff_role        as enum ('owner','manager','staff','delivery');
create type publish_status    as enum ('draft','published','archived');
create type content_language  as enum ('en','te','hi','bilingual','other');
create type lead_source       as enum ('school_form','notebook_configurator','callback','missing_school','kit_enquiry');
create type lead_status       as enum ('new','contacted','quoted','negotiating','won','lost');
create type booklist_status   as enum ('draft','verified','live');                       -- P2
create type order_status      as enum ('placed','confirmed','packed','out_for_delivery','delivered','cancelled'); -- P3
create type order_channel     as enum ('online','shop','whatsapp','portal','admin');     -- P3
create type fulfilment_type   as enum ('delivery','pickup');                             -- P3
create type payment_status    as enum ('pending','captured','failed','refunded');        -- P3
create type payment_method    as enum ('razorpay','cash','upi','cheque','bank_transfer'); -- P3
create type stock_reason      as enum ('opening','purchase','sale','return','adjustment','damage','edition_change'); -- P1 table, used fully P3
create type notebook_option_kind as enum ('size','pages','ruling','cover','binding');
create type notification_status  as enum ('queued','sent','failed');
```

### 6.2 Identity and access (Phase 0)

```sql
roles (key staff_role pk, label text, permissions text[] not null, updated_at)
profiles (id uuid pk references auth.users on delete cascade,
          full_name text, phone text, email citext,
          role staff_role,                -- null = not staff (e.g. school user)
          is_active bool default true, created_at, updated_at)
school_users (id, user_id → auth.users unique, school_id → schools, is_active, created_at)   -- P4
```

Helper functions (`security definer`, `stable`, `search_path = ''`):

```sql
app.current_role()      returns staff_role   -- from profiles where id = auth.uid() and is_active
app.has_perm(p text)    returns boolean      -- p = any(roles.permissions) for current_role()
app.is_staff()          returns boolean
app.current_school_id() returns uuid         -- P4, from school_users
```

These are read from the DB, not JWT claims, so deactivating a user takes effect immediately.

### 6.3 Permission matrix

| Permission | Owner | Manager | Staff | Delivery |
|---|:-:|:-:|:-:|:-:|
| `dashboard.read` | ✓ | ✓ | ✓ | ✓ |
| `products.read` / `products.write` | ✓/✓ | ✓/✓ | ✓/✓ | – |
| `costs.read` | ✓ | ✓ | – | – |
| `prices.bulk` | ✓ | – | – | – |
| `catalog_meta.write` (categories, publishers, boards, classes) | ✓ | ✓ | – | – |
| `leads.read` / `leads.write` | ✓/✓ | ✓/✓ | ✓/✓ | – |
| `content.write` | ✓ | ✓ | – | – |
| `settings.write` | ✓ | ✓ | – | – |
| `notebook_options.write` | ✓ | ✓ | – | – |
| `users.manage` | ✓ | – | – | – |
| `roles.manage` | ✓ | – | – | – |
| `audit.read` | ✓ | ✓ | – | – |
| `records.delete` (hard delete) | ✓ | – | – | – |
| P2: `kits.write`, `schools.write` | ✓ | ✓ | ✓ | – |
| P3: `orders.read` / `orders.write` | ✓/✓ | ✓/✓ | ✓/✓ | assigned only / status only |
| P3: `ledger.read` / `ledger.write` | ✓/✓ | ✓/✓ | – | – |
| P4: `reports.read` | ✓ | ✓ | – | – |

The matrix is seeded into `roles.permissions`. It is mirrored in `lib/auth/permissions.ts` for UI gating only; the DB is authoritative. A test asserts the two match.

### 6.4 Catalogue (Phase 1)

```sql
categories (id, slug citext unique, name_en, name_te, description_en, description_te,
            image_path, parent_id → categories null, is_active, sort_order, timestamps, created_by)
publishers (id, slug citext unique, name_en, name_te, logo_path, website_url,
            is_active, show_in_marquee bool, sort_order, timestamps, created_by)
boards     (id, slug unique, name_en, name_te, is_active, sort_order, …)    -- seeds: State Board (AP), CBSE, ICSE (editable)
classes    (id, slug unique, name_en, name_te, sort_order, is_active, …)    -- seeds: Nursery, LKG, UKG, 1–10, Inter 1st/2nd year, Degree (editable)

products (
  id, slug citext unique not null,
  title_en text not null, title_te text, subtitle_en, subtitle_te,
  authors text[] default '{}',
  publisher_id → publishers, category_id → categories not null,
  board_id → boards null, class_id → classes null,
  language content_language default 'en',
  isbn13 text unique null check (isbn13 ~ '^\d{13}$'),
  edition text, is_new_edition bool default false, is_old_edition bool default false,
  mrp_paise bigint null, price_paise bigint null,                 -- public retail
  stock_qty int not null default 0,                               -- maintained by trigger
  reorder_level int not null default 0,
  status publish_status default 'draft', is_featured bool default false,
  description_en text, description_te text,
  seo_title_en, seo_title_te, seo_description_en, seo_description_te,
  search_tsv tsvector,                                            -- trigger-maintained
  published_at timestamptz, timestamps, created_by,
  check (price_paise is null or mrp_paise is null or price_paise <= mrp_paise)
)
index products_status_cat_idx on (status, category_id)
index products_publisher_idx on (publisher_id) where status = 'published'
index products_tsv_idx gin (search_tsv)
index products_title_trgm gin (title_en gin_trgm_ops), (title_te gin_trgm_ops)
index products_isbn_trgm gin (isbn13 gin_trgm_ops)

product_images (id, product_id → products on delete cascade, path, width int, height int,
                blur_data_url text, alt_en text not null, alt_te text, sort_order, created_at)
product_costs  (product_id pk → products on delete cascade, cost_price_paise bigint, updated_at, updated_by)
product_prices (id, product_id, school_id → schools, price_paise, valid_from date, valid_to date,
                unique (product_id, school_id, valid_from))                                    -- P2/P4
inventory_movements (id, product_id, delta int not null check (delta <> 0), reason stock_reason,
                     note text, ref_type text, ref_id uuid, created_at, created_by)
```

`search_tsv` is built with the `simple` config (Telugu has no Postgres stemmer) over `unaccent(title_en)`, `title_te`, `authors`, `isbn13`, and the publisher name. A trigger on `products` updates it, and a trigger on `publishers` refreshes it when a name changes. `stock_qty` is updated by an `after insert` trigger on `inventory_movements`. Phase 1 stock edits create `adjustment` movements, so history exists from day one.

### 6.5 Leads (Phase 1)

```sql
create sequence lead_ref_seq;
quote_requests (
  id, ref_code text unique not null default ('Q-' || to_char(now() at time zone 'Asia/Kolkata','YYMM') || '-' || lpad(nextval('lead_ref_seq')::text, 4, '0')),
  source lead_source not null, status lead_status not null default 'new',
  position numeric not null default 0,                       -- kanban order within column
  contact_name text not null, contact_role text, phone text not null, email citext,
  school_name text, school_id → schools null,                -- linked in P2
  student_strength int check (student_strength between 1 and 100000),
  classes text[], needs text[], message text,
  notebook_spec jsonb, estimate_min_paise bigint, estimate_max_paise bigint,
  preferred_time text, locale text not null default 'en',
  assigned_to → profiles null, follow_up_at timestamptz,
  converted_order_id uuid null,                              -- FK added in P3
  page_path text, utm jsonb, timestamps
)
index (status, position); index (follow_up_at) where status not in ('won','lost'); index (created_at desc)

quote_notes       (id, quote_id → quote_requests cascade, body text not null, created_at, created_by)
quote_attachments (id, quote_id cascade, bucket text, path text, mime text, size_bytes int,
                   kind text check (kind in ('booklist','logo','other')), original_name text,
                   uploaded_by_staff bool default false, created_at)
```

### 6.6 Notebook configurator (Phase 1)

```sql
notebook_options (id, kind notebook_option_kind, code text, label_en, label_te,
                  meta jsonb,      -- size: {w_mm,h_mm,custom:bool,min_mm,max_mm}; pages: {count}; cover: {hex, texture}; ruling: {pattern}
                  is_active, sort_order, unique (kind, code))
notebook_price_rules (id, size_code text, pages_code text, binding_code text null, cover_code text null,
                      min_qty int not null, max_qty int null,
                      unit_min_paise bigint not null, unit_max_paise bigint not null,
                      logo_print_add_paise bigint default 0, is_active, sort_order,
                      check (unit_min_paise <= unit_max_paise), check (max_qty is null or max_qty >= min_qty))
notebook_gallery (id, image_path, width, height, blur_data_url, caption_en, caption_te, alt_en, alt_te,
                  is_published, sort_order, timestamps)
```

**Estimate algorithm** (`lib/notebook/estimate.ts`, pure). Filter active rules matching size and pages, where binding/cover are either null or equal to the choice, and the quantity is in range. Pick the most specific match (most non-null fields; ties broken by lowest `sort_order`). Return `{min,max} = qty × (unit + logo_add)` or `null`. Custom size uses rules with `size_code = 'custom'`. The same function runs on the server at submit, and the server-computed value is the one stored.

### 6.7 Content and settings (Phase 1)

```sql
site_settings (key text pk, value jsonb not null, updated_at, updated_by)
  -- keys: business {name_en,name_te,phone_e164,whatsapp_e164,email,address_en,address_te,geo{lat,lng},gst_number}
  --       hours {tz:'Asia/Kolkata', week:{mon:[["07:00","14:30"],["16:00","21:30"]],…,sun:[["09:00","13:30"]]}}
  --       google {rating:4.4, review_count:138, maps_url, business_profile_url}
  --       alerts {lead_emails:[…]}  -- server-only, see RLS
  --       features {phone_otp:false, open_library_lookup:false}
hours_overrides (id, date date unique, is_closed bool, slots jsonb null, note_en, note_te, created_by, timestamps)
content_blocks (id, key text unique,            -- e.g. 'home.hero', 'home.notebooks', 'about.story', 'legal.privacy', 'announcement.top'
                kind text, data jsonb not null, -- {en:{…}, te:{…}}; shape validated by a zod schema per kind
                is_published bool default true, starts_at, ends_at, sort_order, timestamps, updated_by)
testimonials (id, author_name, author_role_en, author_role_te, body_en, body_te, rating int null,
              source text, is_published bool default false, sort_order, timestamps)
faqs (id, scope text check (scope in ('schools','notebooks','general','shop')), question_en, question_te,
      answer_en, answer_te, is_published, sort_order, timestamps)
media_assets (id, bucket, path, width, height, blur_data_url, alt_en not null, alt_te, tags text[], created_by, created_at)
```

Settings flagged server-only (`alerts`) live under keys excluded from the anon policy (see 6.10).

### 6.8 System tables (Phase 0/1)

```sql
audit_logs (id bigint identity pk, table_name text, record_id text, action text check (action in ('insert','update','delete')),
            old_data jsonb, new_data jsonb, changed_fields text[], actor_id uuid null, actor_role staff_role null,
            created_at timestamptz default now())
  index (table_name, created_at desc), index (actor_id, created_at desc)
notifications (id, channel text check (channel in ('email','whatsapp_api')), event text, recipient text,
               payload jsonb, status notification_status, attempts int default 0, last_error text,
               ref_type text, ref_id uuid, created_at, sent_at)
notification_templates (id, event text, channel text, locale text, subject text, body text, updated_at, updated_by,
                        unique (event, channel, locale))
rate_limits (key text, window_start timestamptz, count int, primary key (key, window_start))
analytics_events (id bigint identity, name text, path text, locale text, props jsonb, created_at)  -- no IP/UA
```

The generic `app.audit()` trigger is attached to every admin-managed table. It records `auth.uid()`, the role from `app.current_role()`, and the changed keys (computed by diffing JSONB, excluding `updated_at` and `search_tsv`). Service-role writes record a null actor, displayed as "System / website".

`app.rate_limit_hit(p_key text, p_max int, p_window interval) returns boolean`: an atomic upsert on a bucket aligned to the window. Only the service role can execute it. A daily cleanup runs via `pg_cron` if available, otherwise opportunistically on insert.

### 6.9 Later-phase tables (designed now, migrated in their phase)

```sql
-- Phase 2
schools (id, slug unique, name_en, name_te, board_id, address, area, city default 'Proddatur',
         contacts jsonb, strengths jsonb /* {class_slug: n} */, credit_terms_note text,
         kits_enabled bool default false, is_active, timestamps, created_by)
academic_years (id, code text unique /* '2026-27' */, starts_on date, ends_on date, is_current bool)
booklists (id, school_id, class_id, academic_year_id, status booklist_status default 'draft',
           verified_at, verified_by, notes, copied_from_id → booklists null, timestamps, created_by,
           unique (school_id, class_id, academic_year_id))
booklist_items (id, booklist_id cascade, product_id, quantity int default 1 check (quantity > 0),
                is_compulsory bool default true, note_en, note_te, sort_order)
kits (id, booklist_id unique cascade, price_override_paise bigint null, extras_category_ids uuid[],
      timestamps)   -- computed total = sum(items × price) unless override
-- Phase 3
customers (id, kind text check (kind in ('parent','school','walk_in')), name, phone, email, school_id null,
           addresses jsonb, tags text[], notes text, timestamps)
orders (id, ref_code unique, customer_id, school_id null, channel order_channel, status order_status,
        fulfilment fulfilment_type, address jsonb, subtotal_paise, discount_paise, delivery_paise, total_paise,
        payment_status payment_status, razorpay_order_id unique null, quote_id null, kit_id null,
        placed_at, timestamps, created_by)
order_items (id, order_id cascade, product_id, title_snapshot, unit_price_paise, quantity, line_total_paise)
order_status_events (id, order_id, from_status, to_status, note, created_at, created_by)
payments (id, order_id null, school_id null, method payment_method, status payment_status, amount_paise,
          razorpay_payment_id unique null, razorpay_signature text, received_at, reference text,
          raw jsonb, timestamps, created_by)
invoices (id, number text unique, order_id, gstin_placeholder text, pdf_path, issued_at, totals jsonb)
deliveries (id, order_id, assigned_to → profiles, status, proof_photo_path, signature_path,
            delivered_at, notes, timestamps)
suppliers, purchase_entries (simple; P3)
```

### 6.10 RLS policy summary

Every table has RLS enabled. A SQL test (`supabase/tests/rls_enabled.sql`) asserts `relrowsecurity` for all `public` tables. Policies are written per table. In summary:

| Table(s) | anon | staff (via `has_perm`) | school user (P4) |
|---|---|---|---|
| products | `select` where `status='published'` | read: `products.read`; write: `products.write`; delete: `records.delete` | as anon |
| product_images | `select` where parent published | as products | as anon |
| product_costs | none | `costs.read` / `products.write` + `costs.read` | none |
| product_prices | none | `products.read`; bulk ops via RPC requiring `prices.bulk` | `select` where `school_id = app.current_school_id()` |
| categories, publishers, boards, classes | `select` where `is_active` | read all; write `catalog_meta.write` | as anon |
| quote_requests, quote_notes, quote_attachments | none (server action uses service role) | `leads.read` / `leads.write` | none |
| content_blocks, testimonials, faqs, notebook_gallery, media_assets | `select` where published and in date window | `content.write` | as anon |
| notebook_options, notebook_price_rules | `select` where `is_active` | `notebook_options.write` | as anon |
| site_settings | `select` where `key in ('business','hours','google','features')` | read all; write `settings.write` | as anon |
| hours_overrides | `select` (date ≥ today − 1) | `settings.write` | as anon |
| profiles | none | own row; all rows with `users.manage` | own row |
| roles | none | read all staff; write `roles.manage` | none |
| audit_logs | none | `select` with `audit.read`; no update/delete policies at all; insert only via trigger (`security definer`) | none |
| notifications, notification_templates | none | `settings.write` | none |
| rate_limits, analytics_events | none | `analytics_events` select for `dashboard.read` | none |

Column-level protection is never relied on. Sensitive values live in separate tables (A11).

### 6.11 Storage buckets

| Bucket | Public | Max | MIME | Write |
|---|---|---|---|---|
| `product-images` | yes | 5 MB | jpeg, png, webp, avif | staff `products.write` |
| `site-media` | yes | 8 MB | jpeg, png, webp, avif, svg (sanitised) | `content.write` |
| `publisher-logos` | yes | 2 MB | png, webp, svg (sanitised) | `catalog_meta.write` |
| `notebook-gallery` | yes | 8 MB | jpeg, png, webp, avif | `content.write` |
| `quote-uploads` | **no** | 10 MB | pdf, jpeg, png, webp, svg | signed upload URL from server action only |
| `order-docs` (P3) | **no** | 10 MB | pdf, jpeg, png, webp | staff / delivery |

**Upload flow (public).**
1. A client server action `requestUploadSlots({files: [{name,size,type}], turnstileToken})` validates the token, rate-limits, and checks size/type.
2. The server returns `createSignedUploadUrl` slots under `pending/<uuid>/`.
3. The client uploads directly to Supabase Storage.
4. At submit, the server action downloads the first 4 KB of each object to sniff magic bytes. SVGs are fully downloaded, sanitised with DOMPurify (jsdom) and re-uploaded. Each object is moved to `leads/<quote_id>/`, and `quote_attachments` rows are inserted.
5. Orphaned `pending/` objects older than 24 h are removed by a scheduled job (Vercel cron route).

Admin views attachments through 5-minute signed URLs. PDFs are downloaded with `download` disposition.

Image processing (admin uploads): a server action receives the cropped blob (client crop via `react-easy-crop`), uses `sharp` to convert to WebP (max 2000 px) and generate a 16 px blur placeholder, stores `width`, `height` and `blur_data_url`.

---

## 7. Forms pipeline (public)

```
Client (react-hook-form + zodResolver(schema))
  → Turnstile widget (lazy, renders on first focus of form) → token
  → server action submitLead(input)
      1. schema.parse(input)                         (same zod schema, lib/validation/lead.ts)
      2. honeypot empty && Date.now() - startedAt >= 3000
      3. verifyTurnstile(token, ip)
      4. rateLimit(`lead:ip:${sha256(ip+salt)}`, 5, '10 min') && rateLimit(`lead:phone:${phone}`, 3, '1 hour')
      5. finalize uploads (6.11)
      6. insert quote_requests (+ attachments) with service client; server recomputes estimate
      7. notificationService.dispatch('lead.created', { quoteId })   (awaited with 3 s timeout; on failure → notifications row status 'failed')
      8. return { ok: true, ref, whatsappUrl }
  → success UI (animated check, reference code, WhatsApp link)
```

Errors return a typed `ActionResult<T>` (`{ ok: false, fieldErrors?, formError? }`). Error copy is localised from message keys, never raw server text.

---

## 8. Integrations

### 8.1 WhatsApp

```ts
// lib/phone.ts
toIndianE164(input: string): `+91${string}` | null     // accepts 098480 18193, 9848018193, +91-98480-18193
// lib/whatsapp/link.ts
buildWhatsAppLink({ phone, message }: { phone: string; message: string }): string  // https://wa.me/919848018193?text=…
// lib/whatsapp/templates.ts
type TemplateName = 'kit_enquiry' | 'quote_request' | 'catalogue_item' | 'order_status' | 'payment_reminder' | 'missing_school';
renderTemplate(name, locale, vars): string   // strings in messages/{en,te}.json under "whatsapp.*"
```

Messages are capped at 1,500 characters. Kit messages truncate the item list with "+N more".

### 8.2 Notification service

```ts
interface NotificationChannel { name: 'email' | 'whatsapp_api'; send(msg: OutboundMessage): Promise<SendResult> }
class NotificationService { dispatch(event: NotificationEvent, data): Promise<void> } // resolves templates, writes notifications rows, calls channels
```

Phase 1 registers `EmailChannel` (Resend). `WhatsAppApiChannel` is an interface with an Interakt/WATI adapter stub that is not registered until credentials exist. Email templates are React Email components (EN only for internal alerts).

### 8.3 Razorpay (Phase 3, outline)

Server creates a Razorpay order from a server-side priced cart. The client opens Checkout. A route handler `/api/webhooks/razorpay` verifies `X-Razorpay-Signature` with HMAC-SHA256 over the raw body. It is idempotent via a unique `razorpay_payment_id` and an `event_id` table, then updates payments and orders in one transaction. The client-side `handler` response is verified server-side too, but never trusted alone.

### 8.4 Google

- Maps embed URL from the address (no API key), behind a click-to-load facade with a static illustrated map image.
- Directions: `https://www.google.com/maps/dir/?api=1&destination=<encoded address or lat,lng>`.
- Rating link: `google.maps_url` setting (TODO_CONTENT until provided; falls back to a Maps search for "Sri Hari Traders Proddatur").

### 8.5 Open Library (optional, flag `features.open_library_lookup`)

Server action `lookupIsbn(isbn)` → `https://openlibrary.org/isbn/<isbn>.json` with a 3 s timeout. It only prefills empty fields, and staff confirm before saving.

---

## 9. Open/closed status

```ts
// lib/hours/open-status.ts (pure)
type Slot = [start: 'HH:mm', end: 'HH:mm'];
type WeekHours = Record<'mon'|'tue'|'wed'|'thu'|'fri'|'sat'|'sun', Slot[]>;
type Override = { date: 'YYYY-MM-DD'; isClosed: boolean; slots?: Slot[]; note?: string };
type Status =
  | { kind: 'open'; closesAt: string }
  | { kind: 'closing_soon'; closesAt: string }
  | { kind: 'closed'; opensAt: { day: Weekday; time: string; isToday: boolean; isTomorrow: boolean } | null }
  | { kind: 'holiday'; note?: string; opensAt: … | null };
getOpenStatus(nowUtc: Date, week: WeekHours, overrides: Override[], soonMinutes = 30): Status
```

IST conversion uses `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', … })` parts, not offset arithmetic. Slots are half-open `[start, end)`. Search for the next opening runs up to 14 days ahead, honouring overrides. The client island `<OpenStatus>` receives the week and overrides as props (cached with `settings`), renders a fixed-width skeleton on the server, and computes on mount plus every 60 s.

---

## 10. SEO

- `lib/seo/metadata.ts`: `buildMetadata({ locale, path, title, description, image? })` returns canonical (`https://<domain>/<te?>/path`), `alternates.languages` (`en`, `te`, `x-default`→en), OG and Twitter.
- `lib/seo/jsonld.ts`: typed builders `localBusiness(settings)`, `product(p)`, `breadcrumbs(items)`, `faqPage(faqs)`, rendered via `<script type="application/ld+json">` with `<`-escaping.
  - `localBusiness` uses `@type: ['BookStore','LocalBusiness']`, `openingHoursSpecification` from `hours` (two specs for Mon–Sat, one for Sun), `aggregateRating` only when both rating and count exist, and `priceRange` omitted (unknown).
- `app/sitemap.ts`: enumerates static routes × locales, published products, active categories and publishers; `lastModified` from `updated_at`. Split into sitemap index if > 5,000 URLs (`generateSitemaps`).
- `app/robots.ts`: allow `/`, disallow `/admin`, `/portal`, `/api`; sitemap URL.
- OG images: `next/og` `ImageResponse` with the paper background, ink title and a highlighter stroke. Telugu titles use the Noto Sans Telugu TTF loaded from the repo.

---

## 11. Security headers

Set in `next.config.ts` `headers()` for the site, and in `proxy.ts` for admin (nonce).

```
Content-Security-Policy (site):
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com https://checkout.razorpay.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://<supabase-ref>.supabase.co https://*.googleapis.com https://*.gstatic.com;
  font-src 'self';
  connect-src 'self' https://<supabase-ref>.supabase.co wss://<supabase-ref>.supabase.co https://challenges.cloudflare.com https://api.razorpay.com https://vitals.vercel-insights.com;
  frame-src https://challenges.cloudflare.com https://www.google.com https://api.razorpay.com https://checkout.razorpay.com;
  object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Admin: same, with script-src 'self' 'nonce-<n>' 'strict-dynamic' (no unsafe-inline).
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")
Admin only: X-Robots-Tag: noindex, nofollow; Cache-Control: private, no-store
```

Trade-off (A16): the site's `'unsafe-inline'` for scripts is weaker than a nonce. It is accepted because nonces force dynamic rendering of every public page, which would break the LCP budget on 4G. Mitigations: no user HTML is ever rendered unsanitised, JSON-LD is escaped, and `object-src`/`base-uri`/`frame-ancestors` are locked.

---

## 12. Admin UI architecture

- `(protected)/layout.tsx` calls `requireStaff()`. It reads the session with `supabase.auth.getUser()` (verified, not the cookie claims), loads the profile and permissions, enforces AAL2 if the Owner has a verified factor, and provides `PermissionsContext`.
- `requirePermission(p)` is used at the top of every server action and page. Actions are written with a small `adminAction(schema, perm, handler)` wrapper: parse → permission → run with the session client → revalidate → `ActionResult`.
- Data tables: a generic `<DataTable>` (TanStack Table v8) with server-side pagination, filtering and sorting via URL search params (shareable). React Query handles client-side refetch and optimistic row updates.
- Forms: `react-hook-form` + zod. `<I18nField>` renders EN and TE inputs side by side (stacked on mobile) with a "TE missing" badge.
- Image manager: dnd-kit sortable grid, `react-easy-crop` modal, alt text required before save.
- Kanban: dnd-kit with `KeyboardSensor` and a per-card "Move to…" menu for accessibility. `position` uses fractional indexing between neighbours. Realtime channel on `quote_requests` inserts/updates.
- Command palette: shadcn `Command` (cmdk) with module navigation and record search. Shortcuts via a tiny `useHotkeys` hook that ignores events from inputs.
- Theme: `next-themes`, class strategy, admin layout only.

---

## 13. Testing strategy

| Layer | Tool | Scope |
|---|---|---|
| Unit + property | Vitest + fast-check | pure libs in `lib/` (see correctness properties) |
| Component | Vitest + Testing Library (jsdom) | forms validation, I18nField, OpenStatus rendering |
| DB | Supabase CLI `supabase test db` (pgTAP) | RLS matrix, triggers (audit, stock, tsv), rate limit |
| E2E | Playwright (Chromium mobile + desktop) + @axe-core/playwright | P1: notebook quote, admin login, product edit (+ revalidation visible on site). P2: kit finder. P3: checkout |
| Perf | Lighthouse CI (`@lhci/cli`, mobile preset) on `next build && next start` | R18 assertions |
| Bundle | `scripts/bundle-size.ts` reading `.next` build manifests | R18.3 |

### Correctness properties (property-based tests)

1. **Open status, IST invariance.** For any instant `t`, `getOpenStatus(t)` is independent of `process.env.TZ`.
2. **Open status, schedule agreement.** For any `t` with no override, `kind ∈ {open, closing_soon}` iff the IST local time falls inside some slot for that weekday.
3. **Open status, next opening.** When `closed`, the returned `opensAt` is the earliest slot start after `t` within 14 days, and no slot starts between `t` and it.
4. **Override precedence.** If an override exists for IST date(t) with `isClosed`, kind is `holiday` for every `t` on that date.
5. **Phone round-trip.** For any 10-digit Indian mobile `m` (starts 6–9) in any accepted formatting, `toIndianE164(format(m)) === '+91' + m`. Invalid inputs return `null`.
6. **WhatsApp link.** For any message string, `new URL(link).searchParams.get('text') === message` (searchParams already decodes; decoding again breaks messages containing `%`), and the path is digits only.
7. **ISBN.** `isValidIsbn13(isbn10to13(x))` for every valid ISBN-10; the checksum rejects every single-digit corruption.
8. **Money.** `formatINR(paise)` round-trips through `parseINR`. Grouping follows the Indian system (1,00,000).
9. **Notebook estimate monotonicity.** For a fixed matching rule, `estimate(q1) ≤ estimate(q2)` when `q1 ≤ q2` within the rule range, and `min ≤ max` always.
10. **i18n fallback.** `localized(row, f, 'te')` equals `row[f_te]` when non-empty, else `row[f_en]` with `lang: 'en'`.
11. **Message key parity.** `keys(en) == keys(te)` (deep).
12. **Permission parity.** The TS matrix equals the seeded `roles.permissions`.
13. **Motion profile.** `reduced` dominates. `lite` iff any low-end signal and not reduced.

---

## 14. CI / CD

`.github/workflows/ci.yml`:
- `check` job: pnpm install (cached) → lint → typecheck → vitest → build.
- `db` job: Supabase CLI start → migrations → `supabase test db` → verify generated types are current (`git diff --exit-code`).
- `e2e` job (main + PR label): build → start → Playwright against local Supabase with seed data.
- `lighthouse` job (main): LHCI with `lighthouserc.json` asserting ≥0.9 per category and the LCP/CLS budgets.

Vercel: preview per PR, production on `main`. `NEXT_PUBLIC_SITE_URL` per environment.

---

## 15. Environment variables (`.env.example`)

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | canonical origin |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | anon key (RLS-limited) |
| `SUPABASE_SERVICE_ROLE_KEY` | server | service role, used only in `lib/supabase/service.ts` |
| `SUPABASE_PROJECT_REF` | server/CLI | type generation, CSP hosts |
| `RESEND_API_KEY` | server | email |
| `EMAIL_FROM` | server | e.g. `Sri Hari Traders <no-reply@sriharitraders.com>` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | public / server | spam protection |
| `IP_HASH_SALT` | server | rate-limit key hashing |
| `REVALIDATE_SECRET` | server | protects the cron cleanup route |
| `CRON_SECRET` | server | Vercel cron auth |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` | P3 | payments |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | P3 public | checkout |
| `WHATSAPP_API_PROVIDER` / `WHATSAPP_API_KEY` | future | Interakt/WATI |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | public | toggle event layer |

---

## 16. Key decisions and trade-offs

| Decision | Alternatives | Why |
|---|---|---|
| One `quote_requests` table for all leads | Separate tables per form | One pipeline for staff; `source` field keeps reporting clear |
| Separate `product_costs` / `product_prices` tables | Column grants or views | RLS is row-level; separate tables make leaks structurally impossible |
| Hero animation in pure CSS | GSAP hero | LCP must not wait for JS on a cheap Android phone |
| Static CSP on site, nonce CSP on admin | Nonce everywhere | Nonce forces dynamic rendering, losing ISR (see §11) |
| DB-read roles (`app.current_role()`) | JWT custom claims | Revocation is immediate; cost is one indexed lookup per statement (cached by `stable`) |
| Lenis only on `full` profile | Lenis everywhere | Smooth scroll on low-end phones adds input latency |
| Postgres rate limit | Upstash Redis | One fewer vendor; volume is low |
| Migrate tables per phase | All tables in Phase 0 | Reviewable migrations; schema still designed up front |
| Text wordmarks for publishers until logos are cleared | Scrape logos | Trademark use needs the owner's confirmation |
