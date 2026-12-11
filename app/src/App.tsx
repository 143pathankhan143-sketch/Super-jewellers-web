import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { pages } from "./generated/Pages";
import metadata from "./generated/metadata.json";
import { StoreProvider, useStore } from "./lib/context";
import { useCinematicAnimations } from "./hooks/useCinematicAnimations";
import { EditorialHome } from "./features/home/EditorialHome";
import {
  EditorialHeader,
  EditorialFooter,
  ContactBar,
} from "./features/site/EditorialChrome";
import { CustomerGuidanceProvider } from "./features/site/CustomerGuidance";

function PageEffects() {
  const location = useLocation(),
    { config } = useStore();
  useEffect(() => {
    const key = location.pathname.split("/").pop() || "index.html";
    document.body.className =
      pages.find((p) => p.file === key)?.bodyClass || "storefront";
    const data = metadata[key as keyof typeof metadata];
    if (data) {
      const doc = new DOMParser().parseFromString(
        `<title>${data.title}</title>`,
        "text/html",
      );
      document.title = doc.title;
      // Initial HTML is prerendered per URL. On client navigation refresh only original SEO tags.
      for (const m of data.metadata) {
        if (m.tag === "meta" && "content" in m) {
          const info = m as {
            name?: string;
            property?: string;
            content: string;
          };
          const attr = info.name ? "name" : info.property ? "property" : null;
          if (!attr) continue;
          const value = info.name || info.property;
          let el = document.head.querySelector<HTMLMetaElement>(
            `meta[${attr}="${value}"]`,
          );
          if (!el) {
            el = document.createElement("meta");
            el.setAttribute(attr, value!);
            document.head.append(el);
          }
          el.content = info.content;
        }
        if (
          m.tag === "link" &&
          "rel" in m &&
          m.rel === "canonical" &&
          "href" in m
        )
          document
            .querySelector('link[rel="canonical"]')
            ?.setAttribute("href", String(m.href));
      }
    }
  }, [location.pathname]);
  return config.announcement ? (
    <div className="announcement-bar" role="status">
      {config.announcement}
    </div>
  ) : null;
}
function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="section-wrap product-missing"
    >
      <p className="eyebrow">SUPER JEWELLERS · LATUR</p>
      <h1>
        Page not <em>found.</em>
      </h1>
      <p>This page may have moved. The house is still here.</p>
      <a className="button button-gold" href="index.html">
        Return to Super Jewellers ↗
      </a>
    </main>
  );
}
export function App() {
  const root = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useCinematicAnimations(root, location.pathname);
  return (
    <StoreProvider>
      <CustomerGuidanceProvider>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageEffects />
        <div className="page-root" ref={root}>
          <Routes>
            {pages.map(({ file, Component }) => (
              <Route
                key={file}
                path={file === "index.html" ? "/" : `/${file}`}
                element={
                  file === "index.html" ? (
                    <EditorialHome />
                  ) : (
                    <div className="editorial-home editorial-inner">
                      <Component />
                    </div>
                  )
                }
              />
            ))}
            <Route path="/index.html" element={<EditorialHome />} />
            <Route
              path="*"
              element={
                <div className="editorial-home editorial-inner">
                  <EditorialHeader />
                  <NotFound />
                  <EditorialFooter />
                  <ContactBar />
                </div>
              }
            />
          </Routes>
        </div>
      </CustomerGuidanceProvider>
    </StoreProvider>
  );
}
