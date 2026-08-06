# ATCON CMS v3 — Content Model Specification

This is the binding contract for the v3 rebuild. Schema files, frontend reads,
and the seed script all follow the field names here exactly.

## Design principles

1. **Content lives where an editor expects it.** One global per designed page
   (`home-page`, `career-page`, `contact-page`, `insights-page`,
   `privacy-policy`); `site-settings` holds ONLY site-wide chrome (header,
   footer, shared hero video, SEO defaults, analytics).
2. **Repeatable things are arrays; new pages are blocks.** No `problem01Label`
   / `stat3Prefix` numbered fields. Editors add/remove/reorder rows. New
   marketing pages are composed in the `pages` collection from reusable blocks
   that render the SAME shared React sections (PageHero, footer CTA, etc.).
3. **Drafts + versions everywhere content is edited.** Every page global and
   every editorial collection has version history; page globals and pages get
   draft + autosave + live preview. Nothing publishes silently on save.
4. **The API is the CMS API.** Payload's REST (`/api/<collection>`,
   `/api/globals/<slug>`) with correct access control (`authenticatedOrPublished`
   for drafted content, no `read: () => true` on unpublished data, no secret
   backdoor routes). The frontend reads through the typed helpers in
   `src/lib/cms.ts` (local API), never ad-hoc `as any` casts.
5. **One source of truth for copy.** Seeded content in the DB is the truth.
   Frontend fallbacks are minimal resilience defaults defined ONCE in
   `src/lib/cms.ts` (`FALLBACKS` object), not scattered per file.

## Globals

### `site-settings` — tabs: General / SEO / Analytics

```
heroBackgroundVideo: upload(media)        // shared PageHero background video
header: group {
  navLinks: array { label: text req, href: text req }
  ctaLabel: text                           // "Let's talk"
}
footer: group {
  eyebrow: text                            // "Let's BUILD Your Digital Future"
  heading: textarea                        // "Do you have\nany questions?"
  ctaButton: text                          // "Coffee's on us, let's talk"
  email: email                             // connect@atconglobal.com
  addressLabel: text                       // "Brussels, Belgium"
  address: text                            // "Avenue Louise 523, 1050 Brussels, Belgium"
  primaryPhone: text                       // "+32 470 20 45 12"
  secondaryPhone: text
  navLinks: array { label: text req, href: text req }
}
seoDefaults: group {                       // SEO tab
  defaultTitle: text                       // "Atcon — A trusted tech partner for business-led innovation"
  titleTemplate: text                      // "%s — Atcon"
  defaultDescription: textarea
  ogImage: upload(media)                   // empty -> auto-generated card from (site)/opengraph-image.tsx
  // collapsible "Company profile (structured data)" — feeds Organization JSON-LD.
  // Address / phone / email are NOT repeated here; organizationSchema() reads
  // them from the footer group above so the two can never drift.
  organizationName: text                   // "Atcon Global" — legal name, not shown on the site
  linkedinUrl: text                        // Organization.sameAs[]
  xUrl: text                               // Organization.sameAs[]
  twitterHandle: text                      // "@handle" — twitter:site / twitter:creator
  googleSiteVerification: text             // token only, for Search Console HTML-tag method
}
analytics: group { ...verbatim from v2 (Analytics tab unchanged)... }
```

Versions: `versions: { max: 50 }` (history + undo, no draft stage for chrome).
Access: read public, update editors.

### `home-page` — tabs: Hero / Problems / Statement / Services / Process / Trust / Impact / Case studies / Testimonials / Wizard / SEO

```
hero: group {
  title: text req
  subtitle: textarea req                   // full sentence, no line-splitting
  primaryCta: group { label: text req, href: text req }     // "Start a Conversation" → /contact-us/
  secondaryCta: group { label: text req, href: text req }   // "See How We Work" → #how-we-work
  video: upload(media)                     // optional override of site-wide hero video
}
trustedBy: group {
  eyebrow: text                            // "TRUSTED BY TEAMS AT"
  logos: array { image: upload(media) req, name: text req }
}
problems: group {
  eyebrow: text req                        // "GROWTH CREATES COMPLEXITY."
  heading: text req                        // "Technology isn't the problem, unclear direction is"
  items: array {                           // 4 seeded; label "Problem 0N" generated from index
    title: text req                        // "Too Many Tools" (fixed: single spaces)
    illustration: select [tools|opinions|vendors|ownership] req
  }
}
statement: group {
  lead: text req                           // "THIS IS WHERE ATCON COMES IN"
  highlight: text                          // "ATCON" (word inside lead to render with gradient)
  body: textarea req                       // "We sit between strategy and execution. …"
}
services: group {
  eyebrow: text req                        // "WHAT WE OFFER?"
  heading: text req                        // "Offering a complete range of tech solution"
  cards: array {
    title: text req
    description: textarea req              // EVERY card gets one (fixes missing service4Description)
    mini: select [partner|simplify|embed|data|scale|buildapp|automate] req
    width: select [wide|narrow] req        // wide = grid span 3, narrow = span 2
  }
}
process: group {
  eyebrow: text req                        // "How We Work"
  heading: text req                        // "A partnership approach that ensures your success at every step"
  steps: array { title: text req, description: textarea req }  // 4 seeded, ALL editable incl. "Understand"
}
trust: group {
  eyebrow: text req                        // "WHY TRUST US?"
  heading: text req                        // "Where design meets reliable engineering"
  cards: array {
    icon: select [handshake|compass|target|lightbulb|shield|lightning] req
    title: text req
    description: textarea req
  }                                        // all 6 cards editable (fixes 5 hardcoded)
}
impact: group {
  eyebrow: text req                        // "Our Impact"
  heading: text req                        // "Our proven performance indicators"
  stats: array {                           // values finally CMS-editable
    value: text req                        // "98%", "50+", "25+", "10+"
    captionLine1: text req                 // "Client Satisfaction"
    captionLine2: text                     // "& Retention"
  }                                        // render order = array order (fixes stat 1-3-2-4 swap)
  lead: textarea                           // "We've worked in complex enterprise environments…"
  body: textarea                           // "Our clients range from venture-backed startups…"
}
caseStudiesSection: group {
  eyebrow: text req                        // "Case Studies"
  heading: text req                        // "Real results from real partnerships"
  ctaLabel: text                           // "View case study"
}                                          // rows come from the case-studies collection
testimonialsSection: group { heading: text req }  // docs from testimonials collection
wizard: group {
  eyebrow: text req                        // "CUSTOM Strategy"
  heading: textarea req                    // "Discover\nyour tailored solution" (newline = line break)
  optionsSubtitle: text
  challengeTitle: text                     // step titles (wizard logic/options stay in code —
  timelineTitle: text                      //  option keys drive recommendation state machine)
  teamTitle: text
  budgetTitle: text
  connectTitle: text
  connectSubtitle: text
}
seo: group { title: text, description: textarea,
             ogImage: upload(media), noIndex: checkbox }   // shared: src/fields/seo.ts
```

Versions: `versions: { drafts: { autosave: { interval: 1500 } }, max: 50 }`.
Live preview → `/`. Access: read public (published), update editors.

### `career-page`

Existing v2 global kept as-is (arrays already correct), PLUS:

```
hero: group { title: text req, subtitle: textarea }   // absorbed from SiteSettings.careerHero
seo: group { title: text, description: textarea,
             ogImage: upload(media), noIndex: checkbox }   // shared: src/fields/seo.ts; absorbed from SiteSettings.careerSeo
```

Also: give every fallback-only section its seeded content (values/benefits/
audiences/traits arrays seeded from the current hardcoded fallbacks).
Versions + drafts + autosave + live preview → `/career`.

### `contact-page` (new)

```
hero: group { title: text req, subtitle: textarea }
intro: group {
  eyebrow: text                            // "Who we work with"  (typo FIXED — we control copy now)
  heading: text                            // "Built for growth focused organizations ready for structured transformation."
  body: textarea
}
form: group {
  heading: text                            // "Share your challenge."
  submitLabel: text                        // "Send Inquiry"
  successTitle: text
  successBody: textarea
}
seo: group { title: text, description: textarea,
             ogImage: upload(media), noIndex: checkbox }   // shared: src/fields/seo.ts
```

Versions + drafts + autosave + live preview → `/contact-us`.

### `insights-page` (new)

```
hero: group { title: text req, subtitle: textarea }   // fixes fully-hardcoded InsightsHero
newsletter: group { heading, lead, placeholder, submitLabel, note }   // moved from SiteSettings
resources: group { eyebrow, heading, lead, cardCta }                  // moved from SiteSettings
seo: group { title: text, description: textarea,
             ogImage: upload(media), noIndex: checkbox }   // shared: src/fields/seo.ts
```

Versions + drafts + autosave + live preview → `/insights`.

### `privacy-policy`

Existing (title, lastUpdated, sections[]) PLUS `seo` group. Versions + drafts.
The duplicate `SiteSettings.privacyContent.lastUpdated` is GONE.

## Collections

### `media`

`alt: text required`. `imageSizes`: thumbnail 480w, card 1024w, hero 1920w
(undefined heights, position centre). `focalPoint: true`. Admin description.
Access: read public; create/update/delete authenticated.

### `authors` (new)

`name: text req (useAsTitle)`, `role: text`, `avatar: upload(media)`.
Used by insights. Access: read public, write editors.

### `insights`

Keep v2 fields/blocks EXCEPT: replace `authorName`/`authorRole`/`authorAvatar`
with `author: relationship(authors)`; DELETE the legacy `order` field (sort is
by `date`); keep drafts/livePreview/`featuredOnInsights`.

### `testimonials`, `case-studies`, `jobs`, `resources`

- DELETE the `published` checkbox and `order` number field everywhere.
- Add `versions: { drafts: true }` (+ `_status`), access
  `read: authenticatedOrPublished`, write editors.
- Add `orderable: true` (Payload drag-and-drop ordering; default sort `_order`).
- Jobs: also DELETE the dead `moreDetails` field (`condition: () => false`).
- Frontend queries change from `where: { published: { equals: true } }` to
  `where: { _status: { equals: "published" } }` + `sort: "_order"`.

### `pages` — the "create a new page like a proper CMS" collection

```
title: text req
slug: text req unique (index)
layout: blocks [ hero, richText, ctaSection, statsRow, logoStrip,
                 testimonialsBlock, caseStudiesBlock, faq ]
seo: group { metaTitle, metaDescription,
             ogImage: upload(media), noIndex: checkbox }   // shared: src/fields/seo.ts
```

Drafts + autosave + live preview (already had); rendered by the `[slug]`
catch-all through `<RenderBlocks />`, which reuses the SAME shared components
as the designed pages (PageHero, section shells) so a new page automatically
gets the same hero/footer/design language.

#### Block definitions (`src/blocks/`, one file each, slug in parens)

- `hero` (hero): title req, subtitle textarea, ctas array { label, href, variant select [primary|secondary] } — renders `<PageHero>` with the shared site video.
- `richText` (richText): content richText req.
- `ctaSection` (ctaSection): eyebrow, heading req, buttonLabel, buttonHref.
- `statsRow` (statsRow): stats array { value req, captionLine1, captionLine2 }.
- `logoStrip` (logoStrip): eyebrow, logos array { image upload req, name }.
- `testimonialsBlock` (testimonialsBlock): heading — pulls published testimonials.
- `caseStudiesBlock` (caseStudiesBlock): eyebrow, heading — pulls published case studies.
- `faq` (faq): heading, items array { question req, answer textarea req }.

## Users & access (`src/access/roles.ts`)

- `isAdmin`, `isEditor` (admin|editor), `authenticated`, `authenticatedOrPublished`.
- Users collection: read authenticated; create/update/delete **admin only**;
  `role` field-level update admin-only. (Entra callback keeps auto-provisioning.)
- Editorial collections/globals: write = editor+admin. Viewer = read-only admin access.
- **DELETE `/api/seed` route entirely** (unauthenticated wipe backdoor) and the
  InsightsAdminTools seed/wipe buttons. Seeding is `scripts/seed.ts` (dev/ops only).

## Admin

- Keep: AnalyticsDashboard (world map etc.), LoginView, AdminNav look, custom list views.
- AdminNav must list EVERY content surface: Dashboard; Pages group (Home Page,
  Career Page, Contact Page, Insights Page, Privacy Policy — the globals — plus
  Pages collection); Content (Insights, Case Studies, Jobs, Testimonials,
  Resources, Authors, Media); Inbox (submissions, applications, inquiries,
  newsletter); Operations (Users, Site Settings, Analytics Events).
- Custom list view for case-studies + authors (reuse AtconList pattern).

## What is deleted outright

- `src/app/route.ts` (Framer home), `src/app/api/framer-bundle/**`,
  `src/lib/static-page-html.ts`, `src/lib/framer-bundle-patch.ts`,
  `next.config.ts` beforeFiles rewrites,
  `public/index.html|career.html|contact-us.html|privacy-policy.html`,
  `public/framerusercontent.com/sites/**` (JS bundles; images/assets stay),
  `src/app/api/seed/**`, `src/lib/insights-fallback.ts` (no fake public content),
  SiteSettings tabs: Home page / Career page / Contact page / Privacy page / per-page SEO,
  one-off scripts (`cms-*-career.ts`, `seed-home.ts`, `seed-career-hero.ts`, …) →
  replaced by single idempotent `scripts/seed.ts`.
- `/home-preview` route (its page.tsx becomes `/` reading `home-page`).

## Fetching pattern

Every page: `export const revalidate = 60` + tag-based `revalidatePath` from
global/collection `afterChange` hooks (immediate updates, cached reads, no
`force-dynamic` except preview). Draft mode via `draftMode()` + `livePreview`
on all page globals. `getPayloadSafe` stays (CI resilience) but pages render
honest empty states, never fake content.

## Technical SEO

Every URL the site emits — canonical tag, `og:url`, `sitemap.xml` entry, JSON-LD
`@id` — is built by `src/lib/seo.ts`. Do not hand-write absolute URLs elsewhere;
that is how the sitemap and the canonical tags previously ended up advertising
two different hostnames.

**Origin.** `SITE_URL` = `NEXT_PUBLIC_SITE_URL` → (dev builds only)
`NEXT_PUBLIC_SERVER_URL` when it is localhost → `https://atconglobal.com`. A
production build never falls back to the localhost or Azure hostname, so a
missing env var cannot bake a wrong canonical into a prerendered page.
`NEXT_PUBLIC_*` is read at build time: changing it needs a rebuild.

**Canonical paths.** `next.config.ts` sets `trailingSlash: true`, so
`canonicalPath()` appends the slash. A canonical without it 308-redirects and
disagrees with the URL actually served.

**Per-page metadata.** Pages call `buildPageMetadata()` rather than assembling a
`Metadata` object. It restates `og:site_name`, `og:locale`, and the Twitter
handle on every page **on purpose**: Next.js merges metadata shallowly, so a
page-level `openGraph` object replaces the layout's instead of merging with it,
and anything omitted silently vanishes from that page's tags.

**Titles.** The layout owns the `"%s — Atcon"` template. Pass `titleAbsolute`
only for titles that already carry the brand (home, career, contact, privacy),
so nothing renders as "Careers — ATCON — Atcon".

**Structured data.** `Organization` + `WebSite` are emitted once in
`(site)/layout.tsx`; per-page schemas reference them by `@id` instead of
repeating company details. Organization contact data is read from the footer
fields, never duplicated into an SEO-only group. `FAQPage` is built from the
FAQ blocks actually rendered on the page — Google treats FAQ markup whose
answers are not visible as a violation. `JobPosting` is emitted only for roles
that have both a description and a posting date; the rest are skipped rather
than given invented values.

**Indexing.** `seo.noIndex` on any page adds `noindex, follow` and drops the URL
from `sitemap.xml` — the two must always agree. The `/insights?category=…`
filter views are `noindex` with a canonical back to `/insights/`, and are
deliberately NOT blocked in `robots.txt`: a blocked URL can still be indexed
from an inbound link, and blocking it would stop Google from ever reading the
tags that remove it. `robots.txt` blocks `/admin`, `/api/`, `/next/preview`, and
`/stats`; `/_next/` stays crawlable so pages render for the crawler.
