# Campaign artwork provenance and use

The owner requested AI-generated jewellery photography for the appropriate parts of the Super Jewellers website. The six `concept-*.jpg` photographs below were newly AI-generated for that request, not downloaded from a photographer, brand or genuine-product catalogue:

| File | Illustrative subject |
|---|---|
| concept-necklace.jpg | Indian gold-tone bridal necklace |
| concept-gold-rings.jpg | Two gold-tone floral/openwork rings |
| concept-diamond-ring.jpg | Silver-tone solitaire-style ring |
| concept-earrings.jpg | Jhumka-style earrings |
| concept-bangles.jpg | Pair of ornate gold-tone bangles |
| concept-silver-pendant.jpg | Silver-tone floral pendant and chain |

Palette: ivory stone, emerald fabric and soft champagne lighting. These are fictional design concepts. The depicted metals/stones are not verified material/purity/certification claims, and the depicted designs are not evidence of actual stock or a promise that the store can reproduce them.

## Placement and labels

- Eight homepage category panels: appropriate concept image per category; the previously selected bridal portrait is reused only for Bridal.
- Homepage custom-design section: ring inspiration replaces the empty decorative monogram panel.
- Catalogue: six photographs in a separate **Design Inspiration — Not Inventory** gallery, outside `#catalog-grid` and the real product cards.
- Custom enquiry page: compact necklace/ring inspiration beside the form introduction.
- Every placement uses `ConceptArtwork`, with a visible **AI-generated concept artwork** caption and truthful alt text.
- Concept enquiry messages explicitly say the picture is illustrative, not an actual product listing.
- No new products, product IDs, prices, stock claims or certifications are created. Real product images and missing-product-photo placeholders are not replaced with AI photographs.
- No irrelevant photographs are inserted into Contact, policies, customer-uploaded references or real product details.

The build generates lazy-loaded responsive WebP alternatives and stable image dimensions from the retained JPEG sources. The six files total about 1.55 MB of JPEG source data; browsers select the appropriately sized derivatives instead of loading every full-size source upfront.

`bridal-editorial.jpg` remains the previously selected AI bridal campaign artwork. `concept-ring.svg` remains the original static conceptual-ring illustration; it is not one of the six generated photographs. The interactive GLB is a separate original conceptual asset, never inventory.

This authoring note is not copied into the public deployment artifact.
