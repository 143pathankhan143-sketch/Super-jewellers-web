# Homepage redesign — owner-directed approval preview

> **Superseded scope gate:** The owner subsequently asked to keep the existing colours, then authorized completing the entire site and pushing/creating/merging the PR. All remaining pages are now implemented in that same design system. The questions and homepage-review process below are historical design decisions, not a current instruction to pause. Current results are in `MIGRATION_REPORT.md` and `STATUS.md`.

## Scope and approval gate

The owner rejected a lightly polished black/gold site and explicitly requested a genuinely new design, keeping business information and working functionality. Twenty design questions were answered before implementation. **Only the homepage has been redesigned. Do not redesign About, Contact, Catalogue, forms or policy layouts until the owner approves this working homepage.** No deployment is authorized or performed by this preview.

## Confirmed decisions

1. Royal Indian × luxury fashion magazine, not a wedding-card aesthetic.
2. Deep emerald + warm ivory + champagne; black must not be the primary background.
3. Jewellery-focused bridal campaign image with an ivory editorial text panel. Desktop split composition, carefully stacked mobile layout.
4. Main goal: genuine WhatsApp jewellery/custom-design enquiries. Call, directions, appointments and brand impression are secondary.
5. AI campaign imagery is permitted only with a clearly visible **AI-generated concept artwork** label. It is never genuine shop stock or an actual client shoot. Original unverified imagery is not used as actual inventory.
6. English-led headings/navigation/buttons. English default; EN / मराठी switch affects customer guidance/contact instructions/help, not names, codes, numbers, addresses, prices or branding.
7. Hero → Jewellery Collections → Custom Jewellery Enquiry → Separate 3D Showcase → Business/Trust → Showroom/Contact.
8. Cinematic but balanced: staggered headline entrance, gentle image reveal, scroll transitions and refined hover; reduced motion and mobile constraints respected, no scroll hijacking.
9. Single-row sticky ivory header: left wordmark, central Home/Collections/About/Contact, right enquiry action; compact mobile menu.
10. Large high-contrast serif headings, small sans-serif labels, thin champagne separators, restrained arch details.
11. Eight text-led category enquiry panels. No invented products, prices or availability. Genuine empty catalogue clearly explained.
12. Safe-area-aware mobile WhatsApp / Call / Directions bar with page clearance and keyboard/editable-field hiding. Desktop uses header/section actions.
13. AI image focuses on Indian bridal necklaces/earrings/maang tikka, face secondary, uncluttered soft-lit setting.
14. Hero headline: **For Your Defining Moments**. Subtitle: **Explore jewellery enquiries and custom-design possibilities with Super Jewellers, Latur.**
15. Language setting persists locally where storage is available; English remains usable without storage/JavaScript.
16. Later inner-page direction, NOT implemented yet: About/Contact editorial, Catalogue enquiry-led, forms practical/compact, legal pages readable/simple.
17. Hero actions: Explore Collection / Enquire Now. Preserve all business facts.
18. Separate emerald studio, heading **An Experience Beyond the Ordinary**, opt-in ring rotation/zoom, clear **Conceptual 3D Model — Not an Actual Product.** disclaimer, static fallback.
19. Asymmetric collection panels: mixed sizes, selected emerald blocks and quiet arch motifs, simple stacked mobile order.
20. Two AI artwork choices were shown; owner chose **option 1**. Build the homepage with it; obtain homepage feedback before continuing to other pages.

## Asset provenance

- Selected original AI output: `design-concepts/bridal-hero-selected.png`. Selected via the artwork comparison UI; do not generate new alternatives without a requested change.
- Optimized campaign source: `assets/campaign/bridal-editorial.jpg`; derivative WebPs are generated at build time. Visible AI label is embedded and reinforced in the figure caption/alt text.
- Static illustrative ring: `assets/campaign/concept-ring.svg`, original vector drawing, labelled concept, not an actual product photo or a claim that the static fallback is interactive.
- Interactive GLB: existing original procedural CC0 ring; gold/setting views are the same conceptual asset. No real shop model is claimed.
- Homepage typography: locally hosted Cormorant Garamond and DM Sans from Fontsource, using homepage-specific font-family names; SIL Open Font Licence notices shipped under `licenses/`.

## Preservation contract change

The owner explicitly authorized replacing all creative homepage copy/layout apart from business information. The build therefore checks homepage facts using `homepage-business-contract.json`, rather than forcing old slogans, section labels and decorative glyphs into the new design. This is not hidden old-page content or a duplicate old homepage. All other pages still use their full original text contracts. Original files, all route metadata, JSON-LD, backup integrity and original asset hashes remain verified.

Preserved homepage information includes phone, full verified address, hours, rating/review attribution, hallmark/HUID/certificate wording, original collection/service information, Be Shine/ZEON text, metal-rate caveats, custom-design information, payment methods, busy periods, legal name and outbound destinations. Some detail is in accessible native disclosure sections, not discarded.

## Verification

- Lint, strict TypeScript, production build and original/backup integrity: PASS.
- 36 unit tests: PASS.
- Full 30-test Chromium suite: PASS, including all 14 original routes, forms, fallbacks, automated axe checks, new homepage layout/contact/Marathi/product-enquiry checks.
- 1,148 build metadata/content/link assertions plus asset/schema/budget checks: PASS. Count differs from the previous migration because obsolete homepage creative-copy checks were replaced by the approved business-only contract.
- npm audit: zero reported vulnerabilities.
- Latest gzip estimates: application JS 121.43 KB; shared CSS 18.26 KB; lazy 3D scene 293.52 KB; lazy desktop effects 40.02 KB.
- CSS budget revised from 16,000 to 20,000 gzip bytes to allow isolated preview styling while the old inner pages remain unchanged. JS and GLB limits remain unchanged.
- Desktop/mobile screenshots reviewed locally. No actual-phone, Safari/WebKit, live messaging/provider or production-deployment verification is claimed.

## Awaiting owner feedback

Review the homepage visual direction, hero crop/typography, category composition, mobile layout and 3D section. Homepage design approval is still pending. Do not interpret the artwork selection as approval of the complete homepage or permission to redesign the remaining pages.
