import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import baseline from "../../docs/migration/baseline.json" with { type: "json" };
const routes = Object.keys(baseline.pages);
const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};
async function seed(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      "sj_products_v1",
      JSON.stringify([
        {
          id: "test-only-ring",
          name: "__TEST_ONLY_RING__",
          code: "TEST-001",
          category: "Gold",
          type: "Rings",
          description: "Test-only description. Never a production seed.",
          price: 0,
          images: ["assets/royal-gold.jpg", "assets/royal-diamond.jpg"],
          availability: "available",
          featured: true,
        },
        {
          id: "test-only-silver",
          name: "__TEST_ONLY_SILVER__",
          category: "Silver",
          type: "Pendants",
          description: "Test-only silver description.",
          price: 123,
          availability: "available",
        },
        {
          id: "test-only-hidden",
          name: "__TEST_ONLY_HIDDEN__",
          category: "Gold",
          price: 0,
          availability: "hidden",
        },
      ]),
    ),
  );
}
async function fillCommon(page: Page) {
  await page.locator("#f-name").fill("Test Visitor");
  await page.locator("#f-phone").fill("9999999999");
  await page.locator("#f-consent").check();
}
// Every test blocks external fonts/analytics; functional actions are checked by href, never actually sent.
test.beforeEach(async ({ page }) => {
  // Deterministic capable-device profile; constrained profiles are tested explicitly below.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      get: () => 8,
    });
    Object.defineProperty(navigator, "deviceMemory", {
      configurable: true,
      get: () => 8,
    });
  });
  await page.route(/^https:\/\/(?!127\.0\.0\.1|localhost)/, (route) =>
    route.abort(),
  );
});
test("all original .html URLs load directly, hydrate and refresh without JS errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    await page.waitForTimeout(150);
    await page.reload();
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(
        route === "index.html" ? "Super-jewellers-web/$" : `${route}$`,
      ),
    );
  }
  expect(errors.filter((e) => !e.includes("net::ERR_FAILED"))).toEqual([]);
});
test("empty catalogue and no automatic 3D download", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (r) => requested.push(r.url()));
  await page.goto("catalog.html");
  await expect(page.locator("#catalog-grid")).toContainText(
    "being photographed",
  );
  await expect(page.locator(".product-card")).toHaveCount(0);
  expect(requested.some((u) => /JewelleryScene|\.glb/.test(u))).toBe(false);
});
test("catalogue filters real stored data and zero-price enquiry remains contextual", async ({
  page,
}) => {
  await seed(page);
  await page.goto("catalog.html?category=Gold");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-price")).toHaveText("Enquire for price");
  await page.getByRole("button", { name: "Silver", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.locator("#catalog-search").fill("does-not-exist");
  await expect(page.locator("#catalog-grid")).toContainText("No pieces match");
  await page.goto("product.html?id=test-only-ring");
  await expect(page.locator("h1")).toHaveText("__TEST_ONLY_RING__");
  await expect(page.locator(".product-detail-desc")).toHaveText(
    "Test-only description. Never a production seed.",
  );
  const href = await page
    .getByRole("link", { name: "Enquire on WhatsApp" })
    .getAttribute("href");
  expect(new URL(href!).searchParams.get("text")).toContain("TEST-001");
  expect(href).not.toContain("₹0");
  await page.getByRole("button", { name: "Photograph 2" }).click();
  await expect(page.locator(".product-main-image img")).toHaveAttribute(
    "src",
    "assets/royal-diamond.jpg",
  );
});
test("hidden products do not appear through direct details or reservation links", async ({
  page,
}) => {
  await seed(page);
  await page.goto("product.html?id=test-only-hidden");
  await expect(page.locator("h1")).toContainText("Piece not found");
  await page.goto("reserve.html?product=test-only-hidden");
  await expect(page.locator(".selected-chip")).toHaveCount(0);
});
test("reservation validates fields, saves pending draft and offers explicit WhatsApp send", async ({
  page,
}) => {
  await page.goto("reserve.html");
  await page
    .getByRole("button", { name: "Submit reservation request" })
    .click();
  await expect(page.getByRole("alert")).toContainText("full name");
  await fillCommon(page);
  await page.locator("#f-manual-product").fill("Piece seen in store");
  await page.locator("#f-date").fill(tomorrow());
  await page.locator("#f-time").selectOption("11:00");
  await page
    .getByRole("button", { name: "Submit reservation request" })
    .click();
  await expect(page.locator(".success-panel")).toContainText("NOT SENT YET");
  const link = page.getByRole("link", { name: "Send on WhatsApp now" });
  await expect(link).toHaveAttribute(
    "href",
    /^https:\/\/wa.me\/919764453486\?text=/,
  );
  const records = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("sj_reservations_v1") || "[]"),
  );
  expect(records).toHaveLength(1);
  expect(records[0].status).toBe("pending");
  expect(records[0].products[0].name).toBe("Piece seen in store");
});
test("reservation preselects products and supports multiple pieces/removal", async ({
  page,
}) => {
  await seed(page);
  await page.goto("reserve.html?product=test-only-ring");
  await expect(page.locator(".selected-chip")).toContainText(
    "__TEST_ONLY_RING__",
  );
  await page
    .locator(".picker-item")
    .filter({ hasText: "__TEST_ONLY_SILVER__" })
    .click();
  await expect(page.locator(".selected-chip")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Remove __TEST_ONLY_RING__", exact: true })
    .click();
  await expect(page.locator(".selected-chip")).toHaveCount(1);
});
test("appointment capacity is enforced locally and submission persists", async ({
  page,
}) => {
  const date = tomorrow();
  await page.addInitScript(
    (date) =>
      localStorage.setItem(
        "sj_appointments_v1",
        JSON.stringify(
          [0, 1, 2].map((i) => ({
            id: `test-${i}`,
            date,
            time: "11:00",
            status: "confirmed",
          })),
        ),
      ),
    date,
  );
  await page.goto("appointment.html");
  await fillCommon(page);
  await page.locator("#f-date").fill(date);
  await expect(page.locator('#f-time option[value="11:00"]')).toBeDisabled();
  await page.locator("#f-time").selectOption("11:30");
  await page.getByRole("button", { name: /Request this appointment/ }).click();
  await expect(page.locator(".success-panel")).toContainText("NOT SENT YET");
});
test("custom enquiry requires a design brief and saves a local reference image", async ({
  page,
}) => {
  await page.goto("custom.html");
  await fillCommon(page);
  await page.locator("#f-type").selectOption({ index: 1 });
  await page.locator("#f-material").selectOption({ index: 1 });
  await page
    .locator("#f-description")
    .fill("A test-only design brief for checking the form.");
  await page.locator("#f-image").setInputFiles("assets/royal-gold.jpg");
  await expect(page.getByAltText("Reference preview")).toBeVisible();
  await page
    .getByRole("button", { name: /Send custom jewellery enquiry/ })
    .click();
  await expect(page.locator(".success-panel")).toContainText(
    "not automatically attached",
  );
  const record = await page.evaluate(
    () => JSON.parse(localStorage.getItem("sj_custom_enquiries_v1") || "[]")[0],
  );
  expect(record.image).toMatch(/^data:image\/jpeg;base64,/);
});
test("phone, Maps, Instagram and WhatsApp links keep verified destinations", async ({
  page,
}) => {
  await page.goto("contact.html");
  await expect(page.locator('.contact-card[href^="tel:"]')).toHaveAttribute(
    "href",
    "tel:+919764453486",
  );
  await expect(page.locator(".contact-card[data-map-link]")).toHaveAttribute(
    "href",
    "https://maps.app.goo.gl/6y6HvuZfmR6vARVn9",
  );
  await expect(page.locator(".contact-card[data-social]")).toHaveAttribute(
    "href",
    "https://www.instagram.com/super_jewellers__",
  );
  await expect(page.locator(".eh-header-enquire")).toHaveAttribute(
    "href",
    /^https:\/\/wa.me\/919764453486/,
  );
  await expect(page.locator(".contact-card").first()).toContainText(
    "CALL THE STORE",
  );
});
test("mobile navigation, no horizontal overflow and reduced-motion static fallback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("index.html");
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "false");
  for (const route of [
    "index.html",
    "catalog.html",
    "reserve.html",
    "contact.html",
    "reservation-policy.html",
  ]) {
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
test("3D stays lazy until requested and renders its labelled, non-inventory GLB", async ({
  page,
}) => {
  const requested: string[] = [];
  page.on("request", (r) => requested.push(r.url()));
  await page.goto("index.html");
  await expect(
    page.getByRole("button", { name: "Explore in 3D" }),
  ).toBeVisible();
  expect(requested.some((u) => u.endsWith(".glb"))).toBe(false);
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect
    .poll(() => requested.some((u) => u.endsWith("atelier-ring.glb")))
    .toBe(true);
  await page.locator("#showcase-rotation").fill("90");
  await expect(page.locator("#showcase-rotation")).toHaveValue("90");
  await page.getByRole("button", { name: "Reset 3D view" }).click();
  await expect(page.locator("#showcase-rotation")).toHaveValue("0");
  await page.getByRole("button", { name: "Close 3D view" }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("important pages remain meaningful without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of [
    "index.html",
    "about.html",
    "catalog.html",
    "contact.html",
    "faq.html",
  ]) {
    await page.goto(`http://127.0.0.1:4174/Super-jewellers-web/${route}`);
    await expect(page.locator("main h1")).toBeVisible();
    if (route === "catalog.html")
      await expect(page.locator("#catalog-grid")).toContainText(
        "being photographed",
      );
  }
  await context.close();
});

test("missing direct URLs receive real 404 pages, with a working base-path home link", async ({
  page,
}) => {
  const r = await page.goto("missing-page.html");
  expect(r?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("Page not found");
  await page.getByRole("link", { name: "Return to Super Jewellers" }).click();
  await expect(page.locator("h1")).toContainText("Defining");
});
test("WebGL-disabled browser keeps the original static artwork", async ({
  browser,
}) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 });
    Object.defineProperty(navigator, "deviceMemory", { get: () => 8 });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).startsWith("webgl")) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  const page = await context.newPage();
  await page.route(/^https:\/\//, (r) => r.abort());
  await page.goto("http://127.0.0.1:4174/Super-jewellers-web/index.html");
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toHaveCount(
    0,
  );
  await expect(page.locator(".showcase-viewport>img")).toBeVisible();
  await context.close();
});
test("failed GLB load falls back to static imagery instead of a blank hero", async ({
  page,
}) => {
  await page.route("**/atelier-ring.glb", (r) => r.abort());
  await page.goto("index.html");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator(".showcase-overlay")).toContainText(
    "3D is unavailable",
  );
  await expect(page.locator(".showcase-viewport>img")).toBeVisible();
});
test("storage denial never claims a request reached the store", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Denied", "SecurityError");
    };
  });
  await page.goto("appointment.html");
  await fillCommon(page);
  await page.locator("#f-date").fill(tomorrow());
  await page.locator("#f-time").selectOption("11:30");
  await page.getByRole("button", { name: /Request this appointment/ }).click();
  await expect(page.getByRole("alert")).toContainText("Could not save");
  await expect(page.locator(".success-panel")).toHaveCount(0);
});
test("all original pages pass automated WCAG A/AA checks", async ({ page }) => {
  test.setTimeout(90000);
  for (const route of routes) {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations,
      route +
        ": " +
        JSON.stringify(
          result.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
        ),
    ).toEqual([]);
  }
});

test("product quick-view dialog traps focus, preserves enquiry and restores its trigger", async ({
  page,
}) => {
  await seed(page);
  await page.goto("catalog.html");
  const trigger = page.getByRole("button", {
    name: "Quick view __TEST_ONLY_RING__",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Enquire for price");
  await expect(dialog).toContainText(
    "Test-only description. Never a production seed.",
  );
  const close = page.getByRole("button", { name: "Close product preview" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(
      () => document.activeElement?.closest("dialog") !== null,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Photo 2", exact: true }).click();
  await expect(dialog.locator(".quickview-gallery>img")).toHaveAttribute(
    "src",
    "assets/royal-diamond.jpg",
  );
  await expect(
    dialog.getByRole("link", { name: "Enquire on WhatsApp" }),
  ).toHaveAttribute("href", /TEST-001/);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test("constrained CPU and data-saving preferences avoid all 3D downloads", async ({
  page,
}) => {
  for (const mode of ["cpu", "data"]) {
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, "hardwareConcurrency", {
        configurable: true,
        get: () => (mode === "cpu" ? 2 : 8),
      });
      Object.defineProperty(navigator, "connection", {
        configurable: true,
        value: Object.assign(new EventTarget(), { saveData: mode === "data" }),
      });
    }, mode);
    const models: string[] = [];
    const track = (request: import("@playwright/test").Request) => {
      if (/JewelleryScene|\.glb/.test(request.url()))
        models.push(request.url());
    };
    page.on("request", track);
    await page.goto("index.html");
    await expect(page.locator(".showcase-overlay")).toContainText(
      "device or data-saving preference",
    );
    await expect(
      page.getByRole("button", { name: "Explore in 3D" }),
    ).toHaveCount(0);
    await expect(page.locator(".showcase-viewport>img")).toBeVisible();
    expect(models).toEqual([]);
    page.off("request", track);
  }
});
test("studio camera views and WebGL context loss keep the hero usable", async ({
  page,
}) => {
  await page.goto("index.html");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".model-loading")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Stone setting", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Stone setting", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Gold band", exact: true }).click();
  await page
    .locator("canvas")
    .evaluate((canvas) =>
      canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator(".showcase-overlay")).toContainText(
    "3D is unavailable",
  );
  await expect(page.locator(".showcase-viewport>img")).toBeVisible();
});
test("responsive WebP imagery loads while the original JPG URLs stay reachable", async ({
  page,
  request,
}) => {
  await page.goto("index.html");
  await expect(page.locator(".eh-campaign-image")).toHaveAttribute(
    "srcset",
    /\.webp/,
  );
  const current = await page
    .locator(".eh-campaign-image")
    .evaluate((img) => (img as HTMLImageElement).currentSrc);
  expect(current).toContain(".webp");
  expect((await request.get("assets/royal-hero.jpg")).status()).toBe(200);
  expect((await request.get(current)).status()).toBe(200);
});
test("key routes fit phone, tablet and laptop widths", async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "index.html",
      "catalog.html",
      "contact.html",
      "reserve.html",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} at ${width}px`,
      ).toBe(true);
    }
  }
});

test("mobile 3D caps resolution and does not download desktop postprocessing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const effects: string[] = [];
  page.on("request", (r) => {
    if (/Effects-/.test(r.url())) effects.push(r.url());
  });
  await page.goto("index.html");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".model-loading")).toHaveCount(0);
  const dimensions = await page.locator("canvas").evaluate((canvas) => ({
    buffer: (canvas as HTMLCanvasElement).width,
    css: canvas.clientWidth,
  }));
  expect(Math.abs(dimensions.buffer - dimensions.css)).toBeLessThanOrEqual(1);
  expect(effects).toEqual([]);
  await page.getByRole("button", { name: "Close 3D view" }).click();
});
test("reduced-motion changes remove scroll timelines and client navigation does not accumulate them", async ({
  page,
}) => {
  let moduleUrl = "";
  page.on("request", (r) => {
    if (/ScrollTrigger-.*\.js/.test(r.url())) moduleUrl = r.url();
  });
  await page.goto("index.html");
  await expect.poll(() => moduleUrl).not.toBe("");
  const count = () =>
    page.evaluate(async (url) => {
      const module = (await import(url)) as {
        ScrollTrigger: { getAll: () => unknown[] };
      };
      return module.ScrollTrigger.getAll().length;
    }, moduleUrl);
  await expect.poll(count).toBeGreaterThan(0);
  const initial = await count();
  for (const route of [
    "about.html",
    "index.html",
    "about.html",
    "index.html",
  ]) {
    await page.evaluate((route) => {
      history.pushState({}, "", `/Super-jewellers-web/${route}`);
      dispatchEvent(new PopStateEvent("popstate"));
    }, route);
    await expect(page.locator("main h1")).toBeVisible();
    await page.waitForTimeout(200);
  }
  expect(await count()).toBeLessThanOrEqual(initial + 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(count).toBe(0);
});

test("broken WebP derivatives fall back to preserved JPEGs", async ({
  page,
}) => {
  await page.route("**/assets/optimized/**", (r) => r.abort());
  await page.goto("index.html");
  await expect(page.locator(".eh-campaign-image")).not.toHaveAttribute(
    "srcset",
  );
  await expect
    .poll(() =>
      page
        .locator(".eh-campaign-image")
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(page.locator(".eh-campaign-image")).toHaveAttribute(
    "src",
    "assets/campaign/bridal-editorial.jpg",
  );
});
test("missing product photographs show an honest placeholder instead of decorative inventory", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(() => {
    const products = JSON.parse(localStorage.getItem("sj_products_v1") || "[]");
    products[0].images = ["assets/products/test-only-missing-photo.jpg"];
    localStorage.setItem("sj_products_v1", JSON.stringify(products));
  });
  await page.goto("product.html?id=test-only-ring");
  await expect(page.locator(".product-main-image")).toContainText(
    "Photograph unavailable",
  );
  await expect(page.locator(".product-main-image img")).toHaveCount(0);
});

test("editorial homepage follows the approved section order and enquiry contracts", async ({
  page,
}) => {
  await page.goto("index.html");
  await expect(page.locator(".eh-hero h1")).toHaveText(
    "For YourDefiningMoments.",
  );
  await expect(page.locator(".editorial-home")).toHaveCSS(
    "background-color",
    "rgb(248, 245, 238)",
  );
  await expect(page.locator(".eh-hero-art figcaption")).toHaveText(
    "AI-generated concept artwork",
  );
  await expect(page.locator(".eh-category")).toHaveCount(8);
  for (const category of await page.locator(".eh-category").all()) {
    const name = await category.locator("h3").innerText();
    const href = await category.locator("a").getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa.me\/919764453486/);
    expect(new URL(href!).searchParams.get("text")).toContain(name);
  }
  const positions = await page
    .locator(".eh-collections,.eh-custom,.eh-studio,.eh-trust,.eh-visit")
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  await expect(page.locator(".eh-studio")).toContainText(
    "Conceptual 3D Model — Not an Actual Product.",
  );
  await expect(page.locator(".eh-catalogue-note")).toContainText(
    "No verified product listings",
  );
  await expect(page.locator(".eh-real-products")).toHaveCount(0);
});

test("Marathi guidance switch persists without translating facts or English controls", async ({
  page,
}) => {
  await page.goto("index.html");
  const address = await page.locator(".eh-visit-card address").innerText();
  const phone = await page
    .locator('.eh-visit-contacts a[href^="tel:"]')
    .getAttribute("href");
  await page.locator(".eh-language").click();
  await expect(page.locator(".eh-hero-copy .eh-guidance")).toHaveAttribute(
    "lang",
    "mr",
  );
  await expect(page.locator(".eh-hero-copy .eh-guidance")).toContainText(
    "तुमच्या",
  );
  await expect(page.locator(".eh-hero-actions").first()).toContainText(
    "Explore Collection",
  );
  await expect(page.locator(".eh-visit-card address")).toHaveText(address);
  await expect(
    page.locator('.eh-visit-contacts a[href^="tel:"]'),
  ).toHaveAttribute("href", phone!);
  await page.reload();
  await expect(page.locator(".eh-language")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator(".eh-language").click();
  await expect(page.locator(".eh-hero-copy .eh-guidance")).toHaveAttribute(
    "lang",
    "en",
  );
});

test("mobile editorial contact bar leaves footer clear and menu remains keyboard accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("index.html");
  await expect(page.locator(".eh-mobile-contact")).toBeVisible();
  await expect(page.locator(".eh-mobile-whatsapp")).toHaveAttribute(
    "href",
    /^https:\/\/wa.me\/919764453486/,
  );
  await expect(page.locator(".eh-mobile-contact a").nth(1)).toHaveAttribute(
    "href",
    "tel:+919764453486",
  );
  await expect(page.locator(".eh-mobile-contact a").nth(2)).toHaveAttribute(
    "href",
    "https://maps.app.goo.gl/6y6HvuZfmR6vARVn9",
  );
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator(".eh-nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const bar = await page.locator(".eh-mobile-contact").boundingBox();
  const footer = await page.locator(".eh-footer").boundingBox();
  expect(footer!.y + footer!.height).toBeLessThanOrEqual(bar!.y + 1);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

test("verified homepage product enquiries include name code and exact detail link", async ({
  page,
}) => {
  await seed(page);
  await page.goto("index.html");
  const card = page.locator(".eh-real-products article").first();
  await expect(card).toContainText("__TEST_ONLY_RING__");
  await expect(card).toContainText("Enquire for price");
  const href = await card
    .getByRole("link", { name: "WhatsApp Enquiry" })
    .getAttribute("href");
  const message = new URL(href!).searchParams.get("text");
  expect(message).toContain("__TEST_ONLY_RING__");
  expect(message).toContain("TEST-001");
  expect(message).toContain(
    "https://143pathankhan143-sketch.github.io/Super-jewellers-web/product.html?id=test-only-ring",
  );
});

test("every inner page uses the completed editorial system and Marathi customer guidance", async ({
  page,
}) => {
  for (const route of routes.filter((r) => r !== "index.html")) {
    await page.goto(route);
    await expect(page.locator(".editorial-inner")).toHaveCSS(
      "background-color",
      "rgb(248, 245, 238)",
    );
    await expect(page.locator(".eh-header")).toHaveCount(1);
    await expect(page.locator(".eh-footer")).toHaveCount(1);
    await expect(page.locator(".eh-help-band .eh-guidance")).toHaveAttribute(
      "lang",
      "en",
    );
    await page.locator(".eh-language").click();
    await expect(page.locator(".eh-help-band .eh-guidance")).toHaveAttribute(
      "lang",
      "mr",
    );
    await expect(page.locator(".eh-footer")).toContainText(
      "Super Empire Industries Pvt. Ltd.",
    );
    await page.locator(".eh-language").click();
  }
});
test("all routes retain mobile accessibility after the sitewide redesign", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of routes) {
    await page.goto(route);
    const r = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      r.violations,
      route +
        ": " +
        JSON.stringify(
          r.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
        ),
    ).toEqual([]);
  }
});
test("form editing hides mobile fixed contact actions and saved drafts remain accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("appointment.html");
  await expect(page.locator(".eh-mobile-contact")).toBeVisible();
  await page.locator("#f-name").focus();
  await expect(page.locator(".eh-mobile-contact")).not.toBeVisible();
  await page.locator("h1").click();
  await expect(page.locator(".eh-mobile-contact")).toBeVisible();
  await fillCommon(page);
  await page.locator("#f-date").fill(tomorrow());
  await page.locator("#f-time").selectOption("11:30");
  await page.getByRole("button", { name: /Request this appointment/ }).click();
  await expect(page.locator(".success-panel")).toContainText("DRAFT SAVED");
  const r = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(r.violations).toEqual([]);
});
test("catalogue and dialog WhatsApp actions include exact product page links", async ({
  page,
}) => {
  await seed(page);
  await page.goto("product.html?id=test-only-ring");
  const detail = page.locator('.product-summary a[href^="https://wa.me/"]');
  await expect(detail).toHaveCount(1);
  const message = new URL(
    (await detail.getAttribute("href"))!,
  ).searchParams.get("text");
  expect(message).toContain("TEST-001");
  expect(message).toContain("product.html?id=test-only-ring");
  await page.goto("catalog.html");
  await page
    .getByRole("button", { name: "Quick view __TEST_ONLY_RING__" })
    .click();
  const link = page.locator('dialog a[href^="https://wa.me/"]');
  expect(
    new URL((await link.getAttribute("href"))!).searchParams.get("text"),
  ).toContain("product.html?id=test-only-ring");
});

test("AI category photographs load responsively with visible concept labels and truthful enquiries", async ({
  page,
}) => {
  await page.goto("index.html");
  for (const panel of await page.locator(".eh-category").all()) {
    const art = panel.locator(".concept-artwork");
    await art.scrollIntoViewIfNeeded();
    await expect(art.locator("figcaption")).toBeVisible();
    await expect(art.locator("figcaption")).toHaveText(
      "AI-generated concept artwork",
    );
    const img = art.locator("img");
    await expect(img).toHaveAttribute(
      "alt",
      /Not an actual Super Jewellers product/,
    );
    await expect(img).toHaveAttribute("loading", "lazy");
    await expect(img).toHaveAttribute("srcset", /\.webp/);
    await expect
      .poll(() =>
        img.evaluate((node) => (node as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    const href = await panel.locator("a").getAttribute("href");
    expect(new URL(href!).searchParams.get("text")).toContain(
      "not an actual product listing",
    );
  }
  await expect(page.locator(".eh-custom .concept-artwork")).toHaveCount(1);
  await expect(page.locator(".eh-real-products")).toHaveCount(0);
});
test("inspiration galleries never become fake product inventory or replace missing genuine photos", async ({
  page,
}) => {
  await page.goto("catalog.html");
  await expect(page.locator("#catalog-grid .product-card")).toHaveCount(0);
  await expect(page.locator("#catalog-grid")).toContainText(
    "being photographed",
  );
  await expect(page.locator(".concept-gallery")).toContainText("NOT INVENTORY");
  await expect(page.locator(".concept-gallery .concept-artwork")).toHaveCount(
    6,
  );
  await page.locator(".concept-gallery a").first().scrollIntoViewIfNeeded();
  const href = await page
    .locator(".concept-gallery a")
    .first()
    .getAttribute("href");
  expect(new URL(href!).searchParams.get("text")).toContain(
    "not an actual product listing",
  );
  await expect(
    page.locator('.concept-gallery a[href*="product.html"]'),
  ).toHaveCount(0);
  await page.goto("custom.html");
  await expect(
    page.locator(".concept-gallery.is-compact .concept-artwork"),
  ).toHaveCount(2);
  await expect(page.locator("#enquiry-form")).toBeVisible();
});
