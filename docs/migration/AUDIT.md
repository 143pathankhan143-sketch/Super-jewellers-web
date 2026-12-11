# Phase 1 — original repository audit

Baseline: `7f8415dfaceb5fde2e0621f47a3fd540ac004905` (main), working branch `arena/659c36bd-super-jewellers-web`.

## Preservation and backup

Before modifying any original source, archived **all 34 tracked files** using `git archive`.

- Backup: `backups/original-7f8415d.tar.gz`
- SHA-256: `b130ed875efd8b4e0f77a06d7b8c7868942c289faeea9a7bb0f98707d811f1a9`
- Machine-readable inventory, SHA-256 of every source file, every page's metadata, JSON-LD, text nodes and links: `baseline.json`.
- The original root HTML, CSS, JS and assets stay in place during migration. Build output must exclusively publish `dist`, never this backup or the old ZIP.
- Restore in a separate directory with `tar -xzf backups/original-7f8415d.tar.gz -C <empty-directory>`; do not extract over active work.

## Routes and content

14 existing HTML documents: index, about, appointment, cancellation-policy, care, catalog, contact, custom, faq, privacy, product, reservation-policy, reserve, terms. All `.html` paths and query contracts (`category`, `search`, `id`, `product`) must remain valid. The homepage has 19 content sections. There is no root `admin.html` or `404.html`.

Metadata varies by page; preserve the exact original head metadata, canonical paths, OG fields, favicon, index page Twitter tags, Google Search Console verification (`QkoCDLATqQkZ_R9NmDRXtRuyRREBkZ2CNX7UDDZ78dw`) and one JewelryStore JSON-LD block. Both existing sitemaps list only home, privacy and terms; preserve their entries and URLs while adding other public pages. Keep robots directives.

## Data and assets

- `js/config.js`: business name/legal name, full and short address, verified phone/WhatsApp, two Instagram links, WhatsApp channel, Google Maps URL, weekday/Sunday hours, local slot rules, attributed Google rating, blank review URL and no testimonial quotes.
- `js/products.js`: **zero live products**. Three commented templates are examples, NOT inventory. Preserve those comments in original backup/source; never publish them as products.
- Four original JPEG campaign images, about 708 KB total with product-photo README. No real stock photographs, GLB models, compressed textures, model licences or HDR environment files exist.
- README explicitly identifies the campaign images as artwork, not inventory photographs. Do not pass decorative 3D or campaign artwork off as actual product images.

## Functionality audited

- main.js: business-info injection, mobile menu, header scrolling, reveal observer, floating WhatsApp action, homepage product grids, empty states and real-review-only fallback.
- catalog.js: name/code/description search, category and type filtering, URL query initialization, product links, status labels and empty/no-results states.
- product.js: ID/code lookup, hidden-product exclusion, gallery thumbnails, specs, related products, reservation links, context-rich WhatsApp enquiry, document title/description updates.
- forms.js: name/mobile/consent validation, date bounds, weekday/Sunday slots, local appointment capacity, multi-piece reservation/manual name, product preselection, image resize/preview/remove (5 MB input cap), local records, reference IDs, WhatsApp handoff and pending status.
- store.js: existing `sj_*_v1` localStorage data contracts. Data is device-local, NOT a database or synchronized reservations. Preserve compatible products/settings/booking records without clearing browser storage.
- admin.js: **unreachable dormant script** (no admin.html), product CRUD/import/export and client-side password hashing. The migration must not introduce an authentication system or resurrect the archived Supabase implementation.

## Known pre-existing problems (not migration regressions)

1. Privacy/terms/README/robots make outdated claims (no forms/no storage). Correct explanatory copy must be explicit and original text remains recoverable in baseline/backup.
2. Forms incorrectly imply submission automatically delivers a request. In reality, users must open WhatsApp and send. UI must clearly explain this; no automated delivery claims.
3. Generic form/gallery/success CSS is missing; some new homepage classes are unstyled. No focus-visible rules. Existing reduced-motion CSS exists.
4. Product-card image selection bug on homepage ignores provided photos in one helper path. Gallery tablist lacks tab semantics. Hidden product can be preselected through direct reservation query.
5. Date validation permits impossible dates and earlier-today times; slot settings overrides are inconsistently applied. Capacity is local only.
6. No package manifest, tests, CI build or prerendering. GitHub Pages currently uploads the whole repository, including the 746 KB tracked ZIP.
7. The tracked ZIP contains an older admin/Supabase implementation and SQL/edge functions; inspected as historical data, not active code. Do not install or run it.
8. No supplied or licensed jewellery GLB. A realistic model cannot be claimed complete from a missing asset. Require a licensed non-inventory showcase model, with provenance; otherwise use honest static fallback.

## Migration phases and release gates

1. Audit + immutable backup + preservation baseline.
2. React/TypeScript/Vite/Tailwind foundation; original content and metadata conversion; build and type checks.
3. Typed React catalogue, product details, navigation, business information, local forms/WhatsApp; regression tests.
4. Cinematic design, GSAP/reduced motion and lazy, optional Three.js showcase with static fallback. A model without a licence/provenance is not accepted.
5. All-page prerendering, exact `.html` direct paths, Pages base path, route/metadata/content/asset parity checks and browser tests.
6. Build-only CI and explicit release approval; no deployment during migration. Critical route, form, preservation and accessibility tests must pass first.
