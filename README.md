# Super Jewellers · React migration

Owner-directed emerald/ivory editorial homepage preview for **Super Jewellers, Latur**, migrated to React, TypeScript and Vite. **This branch has not been deployed.**

## Completed sitewide design

The owner asked to retain the current emerald/ivory/champagne colours and authorized completing all remaining pages. All 14 routes now share the editorial header/footer, EN / मराठी guidance, safe-area-aware mobile contact bar and locally hosted fonts. About/Contact are editorial, Catalogue/product/dialog are enquiry-led, forms are practical, and policies are readable light layouts. The prior homepage-only approval pause is superseded.

The homepage uses selected, clearly labelled AI bridal artwork and six additional AI jewellery concepts in asymmetric category enquiry panels and a separate conceptual 3D studio. No fake inventory is published. Product WhatsApp messages include name, code where present and the exact detail-page link. **Merging does not deploy:** production publishing remains manually gated.

Current validation: **36 unit tests, 36 Chromium E2E tests, automated accessibility on all 14 routes at desktop/mobile widths, strict TypeScript, lint, build, preservation integrity and npm audit (zero vulnerabilities)** pass locally. Read [`MIGRATION_REPORT.md`](MIGRATION_REPORT.md) for accurate scope, provenance and release limitations.

## Stack

React / React DOM · TypeScript · Vite · Tailwind CSS 4 · Three.js · React Three Fiber · Drei · React Three Postprocessing · GSAP / ScrollTrigger · Lucide React · React Router DOM · npm.

## Original project: preserved, not overwritten

- Original baseline commit: `7f8415dfaceb5fde2e0621f47a3fd540ac004905`.
- Complete backup: `backups/original-7f8415d.tar.gz`.
- Backup checksum, audit, known pre-existing defects and migration gates: [`docs/migration/AUDIT.md`](docs/migration/AUDIT.md).
- File hashes, all original text, metadata, canonical links and JSON-LD: `docs/migration/baseline.json`.
- Every original root HTML/CSS/JS file and image remains unchanged. README and the deployment workflow are intentionally updated after backup.
- The old ZIP, dormant admin script and original source files are **not** shipped in `dist`. No backend, database, Supabase or authentication system has been introduced.

## Local development

Node 22+ and npm are required.

```bash
npm ci
npm run dev         # Automatically generate content, WebP images and the decorative GLB, then start Vite
```

Open the URL printed by Vite, under **`/Super-jewellers-web/`**. The Vite server binds to `0.0.0.0`; Arena preview hosts are allowed. Browser-facing links are relative or use the configured base, never a localhost API.

```bash
npm run lint                # ESLint + strict Hooks lifecycle/dependency rules
npm test                    # Pure data/validation regression tests
npm run check:preservation  # Hash-check original source + backup
npm run build               # Generate, typecheck, build, prerender, verify output
npm run preview             # Preview production output, base path unchanged
npx playwright install chromium
npm run test:e2e             # Real Chromium tests against exact static files (no SPA rewrites)
npm audit
```

`CHROMIUM_PATH` can select an existing local Chromium executable. It is optional; normal Playwright installation is used in CI.

## Architecture

```text
app/src/App.tsx                     React Router routes, page effects, GSAP
app/src/components/Chrome.tsx       Accessible menu, business information, contact actions
app/src/components/Catalogue.tsx    Filters, cards, detail gallery, related products, empty states
app/src/components/BookingForm.tsx  React forms, validation, local drafts, explicit WhatsApp handoff
app/src/components/HeroShowcase.tsx Lazy 3D boundary, static/reduced-motion/WebGL fallbacks
app/src/features/3d/               Scene, model, camera rig, lighting, environment, animation and effects
app/src/features/products/         Accessible lazy quick-view dialog and product photograph handling
app/src/features/site/             Shared editorial chrome, customer guidance and completed inner-page layouts
app/src/hooks/                     Scoped cinematic animation lifecycle and device-quality policy
app/src/lib/                       Typed product/config/request storage and validation
app/src/generated/                 Generated TSX content, config, categories, metadata and original CSS
app/src/styles.css                 Tailwind 4 + original styling + cinematic/responsive layer
scripts/generate.mjs               Original HTML → typed JSX component slots; no innerHTML runtime
scripts/model.mjs                  Reproducible original GLB geometry and its provenance
scripts/images.mjs                 Responsive WebP derivatives; original image bytes preserved
scripts/prerender.tsx              React server rendering for all original HTML URLs + 404
scripts/verify-build.mjs            SEO/content/link/model budget/output leak checks
scripts/serve-pages.mjs             GitHub Pages-like exact-file server for tests
tests/                             Unit and browser regression/accessibility tests
```

Generated files are rebuilt from the preserved original content before each build. Do not hand-edit `app/src/generated`. Deliberate factual copy corrections live in `scripts/generate.mjs`; new React behaviour lives in components, not original DOM scripts. For a later content-editing refactor, first update the preservation baseline with explicit owner approval; do not silently alter historical hashes.

## Business and product preservation

The build reads `js/config.js` and `js/products.js` into typed JSON without retyping business details. Phone, WhatsApp, maps, both Instagram URLs, legal name, address, hours, review attribution and empty testimonials are retained.

**There are currently zero live products in the original repository.** Commented sample objects are not inventory. No products, prices, weights, reviews or photographs have been fabricated. Empty catalogue and zero-price **“Enquire for price”** behaviour remain intact.

To publish a genuine product for all visitors, add its verified object to `js/products.js` and its actual photo to `assets/products/`, then build/test again. Existing schema fields and old single-`image` entries are normalized without losing names/descriptions. Do not use the campaign images or decorative model as stock photographs. The original product-photo guidance remains in `assets/products/README.md` and the backup.

Existing browser-local `sj_products_v1`, `sj_settings_v1`, reservation, appointment and custom-enquiry records are read using their original keys. The migration does not clear local data. Browser-only data is not synchronized across visitors/devices.

## Forms and WhatsApp (important)

Submitting creates a **local draft only**. The customer must open the prepared WhatsApp link and press **Send** for the store to receive it. Reference photos are resized and stored on the current device; the customer must attach them separately in WhatsApp. No automatic messaging, checkout, shipping or confirmed bookings are claimed.

Name, Indian mobile, consent, valid visit dates, showroom hours, visitors and device-local slot capacity are validated. Capacity is **not global**; only the store can confirm. Storage denial/quota errors show an error and WhatsApp fallback rather than falsely claiming delivery. Privacy and reservation explanations are corrected in generated React content; original text is archived.

There was no working `admin.html` in the baseline. The unused password-gated script remains preserved but is not deployed or turned into a new authentication system.

## 3D asset provenance and performance

The original repository contained **no GLB model**. The included **62,960-byte** GLB is original, procedurally authored geometry: a polished gold-band / faceted-stone **conceptual design study**, not a representation of shop inventory. Geometry source is `scripts/model.mjs`; its generated licence is `showcase/LICENSE.txt` (CC0-1.0). No outside model/texture licence is assumed.

- 3D code and model load only after **Explore in 3D**; catalogue requests never download them.
- Static original campaign artwork is always the default and the no-WebGL/reduced-motion/low-device-memory/data-saver/error fallback.
- No texture files are needed (therefore no uncompressed texture downloads).
- Mobile: DPR 1, smaller reflection environment, no Bloom, demand rendering, no autorotation.
- Desktop: capped DPR 1.5, generated lightformers/reflections, subtle Bloom.
- Pause rendering offscreen or in a hidden tab; unmount on Close; keyboard-accessible rotation/reset controls and gold-band / stone-setting camera views.
- Reuse prong/tip geometry, reducing GLB size from 91,844 to 62,960 bytes, without a decoder dependency.
- GSAP animates hero text position, sections, image reveals, product cards, navigation and button interactions. Camera transitions run only on capable desktop devices; timelines/listeners/observers are cleaned up.
- Product quick view is a dynamically imported native dialog, with focus wrapping, Escape and trigger-focus restoration. Catalogue photographs remain separate from the 3D study.
- Build creates 480/960/up-to-1440px WebP variants, reserves intrinsic image dimensions and retains original JPEG URLs/fallbacks.
- The optional 3D JS chunk remains large (~293 KB gzip, plus a separately lazy-loaded ~40 KB desktop-only effects chunk); it is excluded from critical route loading. Further reduction and actual-device GPU testing remain release-review items.

A photoreal scan of an actual shop piece is **not** claimed. If that is required, supply an approved/licensed jewellery GLB; it must remain separate from catalogue photographs and be tested on real devices before release.

## SEO and `.html` URL compatibility

The production build prerenders all 14 original HTML documents, preserving each title, description, canonical URL, OG fields, index Twitter tags, original JewelryStore JSON-LD and Search Console verification. Original sitemap entries and both sitemap URLs survive; other public information pages are added. `product.html?id=…` remains a query route; no invented product URLs are indexed.

All existing `.html` URLs are physical files in `dist`; direct navigation and refresh do not depend on SPA rewrites. Product/category/reservation query parameters are retained. A base-aware `404.html` handles unknown pages. Use the production preview or static test server, **not** `python -m http.server` at the repository root, to review the migration.

## Deployment: deliberately gated

Vite base: **`/Super-jewellers-web/`**.

The updated Pages workflow validates source integrity, lint/Hook rules, unit tests, build/prerender checks, direct-route/refresh/browser regressions, automated accessibility and npm advisories. Pushes and PRs **only validate**. They do not deploy.

After owner visual/content review, actual-device testing, all critical checks passing and merging to main, manually run the workflow on **main** with `deploy: true`. Only `dist` is uploaded, never the backup, ZIP, tests, source or local data. Keep GitHub Pages configured for GitHub Actions. No deployment was performed by the migration work.

See [`MIGRATION_REPORT.md`](MIGRATION_REPORT.md) and [`docs/migration/STATUS.md`](docs/migration/STATUS.md) for completed phases, exact tested coverage and remaining review items.

### AI jewellery imagery update

New AI necklaces, rings, earrings, bangles and pendant photographs are integrated in the homepage and separate catalogue/custom-design inspiration sections. They are labelled illustrative and are not real product listings. Provenance: `assets/campaign/README.md`. This latest photo update is submitted from the working branch for PR review; it has not been merged or deployed.
