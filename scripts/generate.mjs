// Read original files only. Generate typed React content; never execute legacy DOM scripts.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  rmSync,
} from "node:fs";
import { load } from "cheerio";
import vm from "node:vm";
import baseline from "../docs/migration/baseline.json" with { type: "json" };
const out = "app/src/generated";
mkdirSync(out, { recursive: true });
rmSync("app/public", { recursive: true, force: true });
mkdirSync("app/public", { recursive: true });
cpSync("assets", "app/public/assets", {
  recursive: true,
  filter: (path) => !path.endsWith(".md"),
});
writeFileSync(
  "app/src/generated/original.css",
  readFileSync("css/style.css", "utf8").replaceAll("../assets/", "/assets/"),
);
for (const name of ["robots.txt", "sitemap.xml", "sitemap-pages.xml"])
  cpSync(name, `app/public/${name}`);
// Retain the SIL Open Font Licence alongside locally hosted homepage fonts.
mkdirSync("app/public/licenses", { recursive: true });
for (const font of ["cormorant-garamond", "dm-sans", "noto-sans-devanagari"])
  cpSync(
    `node_modules/@fontsource/${font}/LICENSE`,
    `app/public/licenses/${font}.txt`,
  );
const context = { window: {} };
vm.createContext(context);
for (const name of ["config", "products"])
  vm.runInContext(readFileSync(`js/${name}.js`, "utf8"), context);
writeFileSync(
  `${out}/business.json`,
  JSON.stringify(context.window.SJ_CONFIG, null, 2) + "\n",
);
writeFileSync(
  `${out}/products.json`,
  JSON.stringify(context.window.SJ_PRODUCTS, null, 2) + "\n",
);
writeFileSync(
  `${out}/categories.json`,
  JSON.stringify(
    {
      categories: context.window.SJ_CATEGORIES,
      types: context.window.SJ_TYPES,
    },
    null,
    2,
  ) + "\n",
);
const voids = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const names = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  autocomplete: "autoComplete",
  inputmode: "inputMode",
  maxlength: "maxLength",
  minlength: "minLength",
  readonly: "readOnly",
  rowspan: "rowSpan",
  colspan: "colSpan",
  fetchpriority: "fetchPriority",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  viewbox: "viewBox",
};
const bools = new Set([
  "hidden",
  "required",
  "disabled",
  "multiple",
  "checked",
  "selected",
  "autofocus",
]);
function attrs(a, tag = "") {
  return Object.entries(a)
    .flatMap(([k, v]) => {
      if (k.startsWith("on") || k === "selected") return [];
      if (k === "style") {
        const obj = {};
        for (const s of v.split(";")) {
          const [key, ...value] = s.split(":");
          if (value.length)
            obj[
              key.trim().startsWith("--")
                ? key.trim()
                : key.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase())
            ] = value.join(":").trim();
        }
        return [`style={${JSON.stringify(obj)}}`];
      }
      let key = names[k] || k;
      if (k === "checked") key = "defaultChecked";
      if (k === "value" && ["input", "textarea", "select"].includes(tag))
        key = "defaultValue";
      if (k === "autofocus") return [];
      if (bools.has(k)) return [`${key}={true}`];
      if (
        [
          "rows",
          "cols",
          "tabIndex",
          "maxLength",
          "minLength",
          "rowSpan",
          "colSpan",
        ].includes(key)
      )
        return [`${key}={${Number(v)}}`];
      return [`${key}=${JSON.stringify(v)}`];
    })
    .join(" ");
}
let page = "";
function jsx(node) {
  if (node.type === "text")
    return node.data.trim() ? `{${JSON.stringify(node.data)}}` : "";
  if (!node.tagName || ["script", "style"].includes(node.tagName)) return "";
  const tag = node.tagName,
    a = { ...node.attribs },
    id = a.id;
  const children = () => (node.children || []).map(jsx).join("");
  if (page === "custom.html" && a.class === "form-notes")
    return `<ul ${attrs(a, tag)}>${children()}</ul><ConceptGallery compact />`;
  if (tag === "main") {
    a.id = "main-content";
    a.tabindex = "-1";
  }
  if (tag === "a" && a.class?.split(" ").includes("brand"))
    delete a["aria-label"];
  if (tag === "header") return "<EditorialHeader />";
  if (tag === "footer") return "<EditorialFooter /><ContactBar />";
  if (a.class?.split(" ").includes("menu-toggle")) return "<MenuToggle />";
  if (tag === "nav" && a.class === "main-nav")
    return `<Navigation>${children()}</Navigation>`;
  if (id === "year") return "<Year />";
  if (
    id === "toast" ||
    id === "success-panel" ||
    id === "selected-products" ||
    id === "reservation-product-data"
  )
    return "";
  if (id === "product-root") return "<ProductDetail />";
  if (tag === "form" && ["booking-form", "enquiry-form"].includes(id))
    return `<BookingForm kind=${JSON.stringify(page.replace(".html", ""))}>${children()}</BookingForm>`;
  if (a.class === "form-banner") return "";
  if (id === "reservation-products") return "<ReservationPicker />";
  if (id === "image-preview") return "<ReferencePreview />";
  if (id === "f-date") return `<VisitDate ${attrs(a, tag)} />`;
  if (id === "f-time") return "<VisitTime />";
  if (
    ["featured-grid", "arrivals-grid", "popular-grid", "bridal-grid"].includes(
      id,
    )
  )
    return `<HomeProducts kind=${JSON.stringify(id)} />`;
  if (id === "testimonial-grid") return "<Testimonials />";
  if (id === "google-reviews-cta") {
    delete a.hidden;
  }
  if (page === "catalog.html" && a.class === "catalog-toolbar")
    return "<Catalogue />";
  if (
    page === "catalog.html" &&
    ["catalog-categories", "catalog-grid", "catalog-note"].includes(id)
  )
    return "";
  if (a.class === "hero-particles") return "<HeroShowcase />";
  if (
    "data-whatsapp-general" in a ||
    "data-business-phone-link" in a ||
    "data-map-link" in a ||
    "data-review-link" in a ||
    "data-social" in a ||
    "data-whatsapp-channel" in a
  )
    return `<BusinessLink ${attrs(a, tag)}>${children()}</BusinessLink>`;
  const textKeys = [
    "data-business-address",
    "data-business-address-short",
    "data-hours",
    "data-google-rating",
    "data-google-review-count",
  ];
  if (textKeys.some((k) => k in a))
    return `<BusinessText as=${JSON.stringify(tag)} ${attrs(a, tag)}>${children()}</BusinessText>`;
  if (tag === "img") {
    if (a.src?.startsWith("assets/royal-")) {
      a.src = "assets/campaign/bridal-editorial.jpg";
      a.alt =
        "AI-generated concept artwork — not actual Super Jewellers products or a real showroom photograph";
      return `<><PreservedImage ${attrs(a, tag)} /><span className="eh-inline-art-label">AI-generated concept artwork</span></>`;
    }
    return `<PreservedImage ${attrs(a, tag)} />`;
  }
  const content = children();
  return voids.has(tag)
    ? `<${tag} ${attrs(a, tag)} />`
    : `<${tag} ${attrs(a, tag)}>${tag === "main" ? `<PageGuidance page=${JSON.stringify(page)} />` : ""}${content}</${tag}>`;
}
const components = [],
  routes = [];
writeFileSync(
  `${out}/metadata.json`,
  JSON.stringify(
    Object.fromEntries(
      Object.entries(baseline.pages).map(([name, p]) => [
        name,
        { title: p.title, metadata: p.metadata },
      ]),
    ),
    null,
    2,
  ) + "\n",
);
for (const name of Object.keys(baseline.pages)) {
  page = name;
  const $ = load(readFileSync(name, "utf8"));
  // Minimal factual corrections; old statements remain in the immutable original.
  if (name === "privacy.html") {
    $("main section")
      .eq(0)
      .find("p")
      .text(
        "This is a static website for Super Jewellers, Latur, with catalogue, reservation, appointment and custom-enquiry forms. Products, settings and requests may be stored in this browser using localStorage. There is no backend, online checkout or customer account. Nothing is delivered to the store automatically.",
      );
    $("main section")
      .eq(1)
      .find("p")
      .text(
        "Forms save a draft on this device. You must open WhatsApp and send the prepared message to contact the store. Reference photos are not automatically attached: send them in the chat. You can clear local data in browser settings; this does not delete messages already sent. Please avoid sending payment card details or sensitive information. External providers process data under their own privacy policies.",
      );
  }
  if (name === "reserve.html")
    $(".form-legal").html(
      'Submitting saves a request on this device. <b>You must send it on WhatsApp for the store to receive it.</b> It does not confirm the reservation — the store approves it first. <a href="reservation-policy.html">Reservation Policy</a> · <a href="cancellation-policy.html">Cancellation Policy</a>.',
    );
  if (name === "reservation-policy.html")
    $("main section")
      .eq(0)
      .find("p")
      .text(
        "Submitting the reservation form saves your name, mobile number, chosen pieces and preferred visit date and time on this device. Open WhatsApp and send the prepared message for the store to receive your request. No payment is taken online and no piece is sold or shipped through this website.",
      );
  const body = $("body").get(0);
  const content = body.children.map(jsx).join("");
  const comp =
    name
      .replace(".html", "")
      .replace(/(^|-)([a-z])/g, (_, x, c) => c.toUpperCase()) + "Page";
  components.push(`export function ${comp}(){return <>${content}</>}`);
  routes.push(
    `{ file:${JSON.stringify(name)}, bodyClass:${JSON.stringify(body.attribs.class || "")}, Component:${comp} }`,
  );
}
const imports = `import { ConceptGallery } from '../features/site/ConceptArtwork';\nimport { EditorialHeader, EditorialFooter, ContactBar } from '../features/site/EditorialChrome';\nimport { PageGuidance } from '../features/site/CustomerGuidance';\nimport { PreservedImage } from '../components/PreservedImage';\nimport { HeaderShell, MenuToggle, Navigation, Year, BusinessLink, BusinessText } from '../components/Chrome';\nimport { Catalogue, ProductDetail, HomeProducts, Testimonials } from '../components/Catalogue';\nimport { BookingForm, ReservationPicker, ReferencePreview, VisitDate, VisitTime } from '../components/BookingForm';\nimport { HeroShowcase } from '../components/HeroShowcase';\n`;
writeFileSync(
  `${out}/Pages.tsx`,
  "// Generated from preserved original HTML by scripts/generate.mjs. Edit the generator or component slots.\n" +
    imports +
    components.join("\n") +
    "\nexport const pages = [" +
    routes.join(",") +
    "];\n",
);
const head = load(readFileSync("index.html", "utf8"))("head");
head.find('script, link[rel="stylesheet"]').remove();
writeFileSync(
  "app/index.html",
  `<!doctype html>\n<html lang="en"><head>${head.html().replace(/[ \t]+$/gm, "")}\n</head><body class="storefront"><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
);
console.log(
  `Generated ${routes.length} React pages, exact business/product data, and original assets. No original sources modified.`,
);
