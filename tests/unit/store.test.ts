import { describe, it, expect, vi, afterEach } from "vitest";
import {
  baseConfig,
  normalizeProduct,
  formatPrice,
  publicProducts,
  safeImage,
  productMessage,
  waLink,
  validMobile,
  mobile,
  slotsForDate,
  realDate,
  validateDate,
  validateTime,
  slotStatus,
  requestMessage,
  saveRequest,
  keys,
  loadProducts,
  readLocal,
  loadConfig,
  type RequestRecord,
} from "../../app/src/lib/store";
afterEach(() => vi.unstubAllGlobals());
const now = new Date("2026-11-21T04:00:00Z");
function local() {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  });
  return data;
}
describe("Preserved product and contact behaviour", () => {
  it("keeps the seed empty", () => {
    local();
    expect(loadProducts()).toEqual([]);
  });
  it("retains all genuine product fields and old single-image schema", () => {
    const p = normalizeProduct({
      name: "__TEST_ONLY__",
      code: "TEST",
      description: "Exact test description",
      price: 0,
      image: "assets/products/test.jpg",
      purity: "test",
      weight: "test",
    });
    expect(p.description).toBe("Exact test description");
    expect(p.images).toEqual(["assets/products/test.jpg"]);
    expect(p.weight).toBe("test");
  });
  it("excludes hidden and unnamed pieces without excluding reserved pieces", () => {
    expect(
      publicProducts([
        normalizeProduct({ name: "a", availability: "hidden" }),
        normalizeProduct({ name: "b", availability: "reserved" }),
        normalizeProduct({ name: "" }),
      ]).map((p) => p.name),
    ).toEqual(["b"]);
  });
  it.each([0, -1, NaN, Infinity])(
    "uses enquiry for non-positive/nonfinite price %s",
    (price) => expect(formatPrice(price)).toBe("Enquire for price"),
  );
  it("formats positive INR prices without inventing values", () =>
    expect(formatPrice(12345)).toContain("12,345"));
  it("does not add zero prices to enquiry messages", () =>
    expect(
      productMessage(
        normalizeProduct({ name: "test", code: "CODE", price: 0 }),
      ),
    ).not.toContain("₹0"));
  it("retains piece context in WhatsApp messages", () => {
    const url = new URL(
      waLink(
        productMessage(
          normalizeProduct({ name: "__TEST_ONLY__", code: "TEST-CODE" }),
        ),
      ),
    );
    expect(url.pathname).toBe("/919764453486");
    expect(url.searchParams.get("text")).toContain("TEST-CODE");
  });
  it("retains verified details", () => {
    expect(baseConfig.businessAddress).toContain("Bhande Galli");
    expect(baseConfig.mapsUrl).toBe(
      "https://maps.app.goo.gl/6y6HvuZfmR6vARVn9",
    );
    expect(baseConfig.testimonials).toEqual([]);
  });
  it("supports Indian international and local phone formats", () => {
    expect(validMobile("+91 97644 53486")).toBe(true);
    expect(mobile("+91 97644 53486")).toBe("9764453486");
    expect(validMobile("1234567890")).toBe(false);
  });
  it("blocks executable product-image schemes", () => {
    expect(safeImage("javascript:alert(1)")).toBeUndefined();
    expect(safeImage("data:image/svg+xml,a")).toBeUndefined();
    expect(safeImage("assets/products/test.webp")).toBeTruthy();
  });
});
describe("Business hours and local request persistence", () => {
  it("keeps weekday 30-minute slots within 11–20:30", () => {
    const s = slotsForDate("2026-11-23");
    expect(s[0]).toBe("11:00");
    expect(s.at(-1)).toBe("20:00");
    expect(s).toHaveLength(19);
  });
  it("keeps Sunday slots within 11–18", () =>
    expect(slotsForDate("2026-11-22").at(-1)).toBe("17:30"));
  it("rejects impossible calendar dates", () => {
    expect(realDate("2026-02-30")).toBe(false);
    expect(slotsForDate("2026-02-30")).toEqual([]);
    expect(validateDate("2026-02-30", baseConfig, now)).toBeTruthy();
  });
  it("rejects past dates and dates beyond the visit window", () => {
    expect(validateDate("2026-11-20", baseConfig, now)).toBeTruthy();
    expect(validateDate("2027-11-21", baseConfig, now)).toBeTruthy();
    expect(validateDate("2026-11-22", baseConfig, now)).toBe("");
  });
  it("rejects time outside business hours", () =>
    expect(
      validateTime("2026-11-23", "21:00", [], baseConfig, now),
    ).toBeTruthy());
  it("rejects earlier-today times in showroom timezone", () =>
    expect(
      validateTime(
        "2026-11-21",
        "11:00",
        [],
        baseConfig,
        new Date("2026-11-21T08:00:00Z"),
      ),
    ).toContain("upcoming"));
  it("counts only pending/confirmed local appointment records", () => {
    const a = ["pending", "confirmed", "completed", "cancelled"].map(
      (status, i) =>
        ({
          id: String(i),
          date: "2026-11-23",
          time: "11:00",
          status,
        }) as RequestRecord,
    );
    expect(slotStatus("2026-11-23", "11:00", a).remaining).toBe(1);
  });
  it("applies old settings overrides consistently", () => {
    const data = local();
    data.set(
      keys.settings,
      JSON.stringify({
        hours: { weekdayOpen: "12:00" },
        slotMinutes: 60,
        slotCapacity: 2,
      }),
    );
    const cfg = loadConfig();
    expect(slotsForDate("2026-11-23", cfg)[0]).toBe("12:00");
    expect(cfg.slotCapacity).toBe(2);
  });
  it("retains old products stored in sj_products_v1", () => {
    const data = local();
    data.set(
      keys.products,
      JSON.stringify([
        {
          name: "__TEST_ONLY__",
          description: "Do not alter this description",
          image: "assets/products/test.jpg",
        },
      ]),
    );
    expect(loadProducts()[0].description).toBe("Do not alter this description");
  });
  it("saves compatible pending records without automatic delivery", () => {
    local();
    const r = saveRequest("appointment", {
      name: "Test",
      phone: "9999999999",
      date: "2026-11-23",
      time: "11:00",
      consent: true,
    });
    expect(r?.id).toMatch(/^SJ-A-\d{6}-\d{4}$/);
    expect(r?.status).toBe("pending");
    expect(readLocal<RequestRecord[]>(keys.appointment, [])).toHaveLength(1);
    expect(requestMessage("appointment", r!)).toContain(
      "confirmed only by the store",
    );
  });
  it("reports storage quota failure, never falsely claiming receipt", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("Quota");
      },
    });
    expect(
      saveRequest("custom", {
        name: "Test",
        phone: "9999999999",
        consent: true,
      }),
    ).toBeNull();
  });
  it("handles corrupt JSON without clearing storage", () => {
    const data = local();
    data.set(keys.products, "bad json");
    expect(loadProducts()).toEqual([]);
    expect(data.get(keys.products)).toBe("bad json");
  });
});
