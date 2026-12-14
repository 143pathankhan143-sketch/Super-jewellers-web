import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ConceptGallery } from "../features/site/ConceptArtwork";
import { ProductImage } from "../features/products/ProductImage";
import { useLocation } from "react-router-dom";
import { ArrowUpRight, Search, Gem } from "lucide-react";
import { useStore } from "../lib/context";
import {
  availability,
  formatPrice,
  hasDirectWhatsApp,
  safeImage,
  productMessage,
  telLink,
  waLink,
  type Product,
} from "../lib/store";
import lists from "../generated/categories.json";

const ProductDialog = lazy(() => import("../features/products/ProductDialog"));
export function ProductCard({ product: p }: { product: Product }) {
  const [preview, setPreview] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closePreview = useCallback(() => setPreview(false), []);
  return (
    <article className="product-card">
      <a
        className="product-card-link"
        href={`product.html?id=${encodeURIComponent(p.id)}`}
        aria-label={`View ${p.name}`}
      >
        <div className="product-photo">
          <ProductImage product={p} />
          {p.newArrival && <span className="product-flag">NEW</span>}
          {p.featured && (
            <span className="product-flag flag-featured">FEATURED</span>
          )}
          {p.availability !== "available" && (
            <span className={`product-status status-${p.availability}`}>
              {availability[p.availability]}
            </span>
          )}
          <span className="product-open">
            <ArrowUpRight size={20} />
          </span>
        </div>
        <div className="product-info">
          <span className="category-label">{p.type || p.category}</span>
          <h3>{p.name}</h3>
          {p.code && <span className="product-code">{p.code}</span>}
          <span className="product-price">{formatPrice(p.price)}</span>
        </div>
      </a>
      <button
        ref={trigger}
        type="button"
        className="quickview-button"
        aria-label={`Quick view ${p.name}`}
        aria-haspopup="dialog"
        onClick={() => setPreview(true)}
      >
        Quick view ↗
      </button>
      {preview && (
        <Suspense
          fallback={<span role="status">Opening product preview…</span>}
        >
          <ProductDialog
            product={p}
            onClose={closePreview}
            returnFocus={trigger.current}
          />
        </Suspense>
      )}
    </article>
  );
}
export function EmptyCatalogue({ small = false }: { small?: boolean }) {
  const { config } = useStore();
  return (
    <div className={`empty-state ${small ? "small" : ""}`}>
      <Gem size={28} className="empty-gem" />
      <p>Our online collection is being photographed in the showroom.</p>
      <small>
        Visit us at Bhande Galli, Latur — or call{" "}
        <a href={telLink(config)}>{config.businessPhone}</a> to see today's
        designs.
      </small>
      <div className="hero-actions">
        <a className="text-link" href="reserve.html">
          Reserve a viewing ↗
        </a>
        <a className="text-link" href="custom.html">
          Custom jewellery enquiry ↗
        </a>
      </div>
    </div>
  );
}
export function Catalogue() {
  const { publicProducts: all } = useStore(),
    location = useLocation();
  const [q, setQ] = useState(""),
    [category, setCategory] = useState("All"),
    [type, setType] = useState("All");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQ(params.get("search") || "");
    setCategory(params.get("category") || "All");
  }, [location.search]);
  const types = [
    ...new Set([...lists.types, ...all.map((p) => p.type)]),
  ].filter((t) => all.some((p) => p.type === t));
  const categories = [
    ...new Set([
      "All",
      ...lists.categories,
      ...all.map((p) => p.category),
      category,
    ]),
  ];
  const filtered = all.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (type === "All" || p.type === type) &&
      `${p.name} ${p.code} ${p.category} ${p.type} ${p.description}`
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  return (
    <>
      <div className="catalog-toolbar">
        <form
          className="catalog-search"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="sr-only" htmlFor="catalog-search">
            Search jewellery
          </label>
          <input
            type="search"
            id="catalog-search"
            placeholder="Search by name or product code…"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" aria-label="Search">
            <Search size={20} />
          </button>
        </form>
        <div className="catalog-selects">
          <label className="sr-only" htmlFor="catalog-type">
            Filter by type
          </label>
          <select
            id="catalog-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="All">All types</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <span className="catalog-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
      </div>
      <div
        className="category-tabs"
        role="group"
        aria-label="Filter by category"
      >
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            className={`category-tab ${category === c ? "active" : ""}`}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c === "All" ? "All jewellery" : c}
          </button>
        ))}
      </div>
      <div className="product-grid" id="catalog-grid">
        {!all.length ? (
          <EmptyCatalogue />
        ) : !filtered.length ? (
          <div className="empty-state">
            No pieces match that search.
            <br />
            <small>
              Try another keyword, or call us — we may have it in the showroom.
            </small>
          </div>
        ) : (
          filtered.map((p) => <ProductCard key={p.id} product={p} />)
        )}
      </div>
      <p className="catalog-note">
        {filtered.length > 0
          ? "Every piece is subject to availability. Confirm weight, purity and certification in store."
          : ""}
      </p>
      <ConceptGallery />
    </>
  );
}
export function HomeProducts({ kind }: { kind: string }) {
  const { publicProducts: all } = useStore();
  const items = all
    .filter((p) =>
      kind === "bridal-grid"
        ? p.category === "Bridal"
        : kind === "arrivals-grid"
          ? p.newArrival
          : kind === "popular-grid"
            ? p.popular || p.featured
            : p.featured,
    )
    .slice(0, 8);
  if (!all.length && kind !== "featured-grid")
    return (
      <div className="empty-state small">
        <p>
          {kind === "bridal-grid"
            ? "Bridal pieces are being photographed. Visit the showroom to view the bridal edit."
            : kind === "arrivals-grid"
              ? "New arrivals will appear here. Follow us on Instagram for fresh designs."
              : "Popular pieces will appear here. Ask in store for this week’s highlights."}
        </p>
      </div>
    );
  return (
    <div className="product-grid">
      {!all.length ? (
        <EmptyCatalogue small />
      ) : items.length ? (
        items.map((p) => <ProductCard key={p.id} product={p} />)
      ) : (
        <div className="empty-state small">
          Pieces for this edit will appear here. Visit the showroom for today's
          collection.
        </div>
      )}
    </div>
  );
}
export function Testimonials() {
  const { config } = useStore();
  const testimonials = config.testimonials as {
    quote: string;
    name: string;
    rating?: number;
  }[];
  if (!testimonials.length) return null;
  return (
    <div className="testimonial-grid">
      {testimonials.map((t, i) => (
        <figure className="testimonial-card" key={i}>
          <div className="stars" aria-label={`${t.rating || 5} out of 5`}>
            ★★★★★
          </div>
          <blockquote>{t.quote}</blockquote>
          <figcaption>{t.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
export function ProductDetail() {
  const { publicProducts: all, config, ready } = useStore(),
    location = useLocation();
  const [index, setIndex] = useState(0),
    [id, setId] = useState("");
  useEffect(() => {
    setId(new URLSearchParams(location.search).get("id") || "");
    setIndex(0);
  }, [location.search]);
  const p = all.find((p) => p.id === id || p.code === id);
  useEffect(() => {
    if (!p) return;
    document.title = `${p.name}${p.code ? ` (${p.code})` : ""} — Super Jewellers Latur`;
    const desc = document.querySelector('meta[name="description"]');
    if (p.description)
      desc?.setAttribute("content", p.description.slice(0, 155));
  }, [p]);
  if (!p)
    return (
      <div className="section-wrap product-missing">
        <p className="eyebrow">THE SUPER JEWELLERS COLLECTION</p>
        <h1>
          Piece not <em>found.</em>
        </h1>
        <p className="policy-lead">
          This piece may have moved or been retired from the online catalogue.
          Browse the full collection, or message us — we will help you find it.
        </p>
        {!ready && <span className="sr-only">Loading catalogue</span>}
        <div className="hero-actions">
          <a className="button button-gold" href="catalog.html">
            Browse catalogue ↗
          </a>
          <a
            className="button button-ghost"
            href={waLink(
              "Hello Super Jewellers, I am looking for a piece from your catalogue. Please help.",
              config,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask on WhatsApp ↗
          </a>
        </div>
      </div>
    );
  const related = all
    .filter((x) => x.id !== p.id)
    .sort(
      (a, b) =>
        Number(b.category === p.category) - Number(a.category === p.category),
    )
    .slice(0, 4);
  return (
    <div className="section-wrap product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a>
        <span>/</span>
        <a href="catalog.html">Catalogue</a>
        <span>/</span>
        <a href={`catalog.html?category=${encodeURIComponent(p.category)}`}>
          {p.category}
        </a>
        <span>/</span>
        <span aria-current="page">{p.name}</span>
      </nav>
      <div className="product-layout">
        <div className="product-gallery">
          <div className="product-main-image">
            <ProductImage key={p.id} product={p} index={index} />
          </div>
          {p.images.length > 1 && (
            <div
              className="product-thumbs"
              role="group"
              aria-label="Product photographs"
            >
              {p.images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  className={`product-thumb ${index === i ? "active" : ""}`}
                  aria-label={`Photograph ${i + 1}`}
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                >
                  {safeImage(src) && <img src={src} alt="" />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-summary">
          <p className="eyebrow">{p.category} · SUPER JEWELLERS</p>
          <h1>{p.name}</h1>
          {p.code && (
            <p className="product-detail-code">
              Product code · <b>{p.code}</b>
            </p>
          )}
          <div className="product-detail-price">{formatPrice(p.price)}</div>
          <p className="product-detail-desc">
            {p.description ||
              "Visit the showroom to view this piece and request full details."}
          </p>
          <div className="product-specs">
            {[
              ["PURITY", p.purity],
              ["MATERIAL", p.material],
              ["WEIGHT", p.weight],
              ["TYPE", p.type],
            ]
              .filter(([, v]) => v)
              .map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <p>{value}</p>
                </div>
              ))}
          </div>
          <p className="product-availability">
            {availability[p.availability]}
            {p.availability === "reserved"
              ? " — you can still enquire; the store will share similar designs."
              : ""}
          </p>
          <div className="hero-actions product-actions">
            {p.availability !== "unavailable" && (
              <a
                className="button button-gold"
                href={`reserve.html?product=${encodeURIComponent(p.id)}`}
              >
                Reserve this jewellery ↗
              </a>
            )}
            <a
              className="button button-ghost"
              href={waLink(productMessage(p), config)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {hasDirectWhatsApp(config)
                ? "Enquire on WhatsApp"
                : "Open WhatsApp Channel"}{" "}
              ↗
            </a>
          </div>
          <p className="product-fineprint">
            This is an in-store viewing reservation request — not an online
            purchase. The store confirms availability before your visit.
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="related-section">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">YOU MAY ALSO LIKE</p>
              <h2>
                Related <em>pieces.</em>
              </h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((x) => (
              <ProductCard key={x.id} product={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
