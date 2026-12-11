import business from "../generated/business.json";
import seed from "../generated/products.json";

export const baseConfig = business;
export type Config = typeof business;
export type Availability = "available" | "unavailable" | "reserved" | "hidden";
export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  type: string;
  purity: string;
  description: string;
  weight: string;
  price: number;
  material: string;
  images: string[];
  availability: Availability;
  featured: boolean;
  newArrival: boolean;
  popular: boolean;
  createdAt: string;
}
export interface RequestRecord {
  id: string;
  createdAt: string;
  status: string;
  name: string;
  phone: string;
  consent: boolean;
  date?: string;
  time?: string;
  visitors?: string;
  message?: string;
  notes?: string;
  interest?: string;
  products?: Pick<Product, "id" | "code" | "name">[];
  type?: string;
  material?: string;
  budget?: string;
  description?: string;
  image?: string | null;
}
export const keys = {
  products: "sj_products_v1",
  settings: "sj_settings_v1",
  reserve: "sj_reservations_v1",
  appointment: "sj_appointments_v1",
  custom: "sj_custom_enquiries_v1",
} as const;
export const availability: Record<Availability, string> = {
  available: "Available",
  unavailable: "Temporarily Unavailable",
  reserved: "Reserved",
  hidden: "Hidden",
};
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
export function writeLocal(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function normalizeProduct(
  p: Partial<Product> & { image?: string },
  index = 0,
): Product {
  const name = String(p.name || "").trim();
  const slug =
    String(p.code || name || `item-${index}`)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item";
  return {
    id: String(p.id || slug),
    code: String(p.code || ""),
    name,
    category: String(p.category || "Gold"),
    type: String(p.type || ""),
    purity: String(p.purity || ""),
    description: String(p.description || ""),
    weight: String(p.weight || ""),
    price:
      Number(p.price) > 0 && Number.isFinite(Number(p.price))
        ? Number(p.price)
        : 0,
    material: String(p.material || ""),
    images: (Array.isArray(p.images)
      ? p.images
      : p.image
        ? [p.image]
        : []
    ).filter((x) => typeof x === "string"),
    availability:
      p.availability && Object.hasOwn(availability, p.availability)
        ? p.availability
        : "available",
    featured: !!p.featured,
    newArrival: !!p.newArrival,
    popular: !!p.popular,
    createdAt: p.createdAt || "",
  };
}
export const seedProducts: Product[] = (seed as Partial<Product>[]).map(
  normalizeProduct,
);
export function loadProducts(): Product[] {
  const data = readLocal<unknown>(keys.products, seedProducts);
  return Array.isArray(data)
    ? data.filter((p) => p && typeof p === "object").map(normalizeProduct)
    : seedProducts;
}
export function loadConfig(defaultConfig: Config = baseConfig): Config {
  const s = readLocal<Partial<Config>>(keys.settings, {});
  if (!s || typeof s !== "object") return defaultConfig;
  const next: Config = {
    ...defaultConfig,
    hours: { ...defaultConfig.hours },
    slotMinutes: positive(s.slotMinutes, defaultConfig.slotMinutes),
    slotCapacity: positive(s.slotCapacity, defaultConfig.slotCapacity),
  };
  for (const key of [
    "businessPhone",
    "whatsappNumber",
    "businessAddress",
    "hoursDisplay",
    "instagramUrl",
    "announcement",
  ] as const) {
    if (typeof s[key] === "string" && s[key]!.trim() !== "")
      next[key] = s[key]!;
  }
  if (s.hours && typeof s.hours === "object") {
    for (const key of [
      "weekdayOpen",
      "weekdayClose",
      "sundayOpen",
      "sundayClose",
    ] as const) {
      if (
        typeof s.hours[key] === "string" &&
        Number.isFinite(minutes(s.hours[key]))
      )
        next.hours[key] = s.hours[key];
    }
  }
  return next;
}
function positive(n: unknown, fallback: number) {
  return Number.isFinite(Number(n)) && Number(n) > 0
    ? Math.max(1, Math.floor(Number(n)))
    : fallback;
}
export function publicProducts(products: Product[]) {
  return products.filter((p) => p.name && p.availability !== "hidden");
}
export function formatPrice(value: number) {
  return value > 0 && Number.isFinite(value)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: value % 1 ? 2 : 0,
      }).format(value)
    : "Enquire for price";
}
export function safeImage(src: string): string | undefined {
  return /^(assets\/|\/Super-jewellers-web\/assets\/|https:\/\/|data:image\/(?:jpeg|png|webp);base64,)/i.test(
    src,
  )
    ? src
    : undefined;
}
export function hasDirectWhatsApp(cfg = baseConfig) {
  return !!String(cfg.whatsappNumber || "").replace(/\D/g, "");
}
export function waLink(message: string, cfg = baseConfig) {
  const n = String(cfg.whatsappNumber || "").replace(/\D/g, "");
  return n
    ? `https://wa.me/${n}?text=${encodeURIComponent(message)}`
    : cfg.whatsappChannelUrl || cfg.mapsUrl;
}
export function telLink(cfg = baseConfig) {
  return `tel:${cfg.businessPhone.replace(/[^\d+]/g, "")}`;
}
export const generalMessage =
  "Hello Super Jewellers, I would like to know more about your collections. Please share details.";
export function productMessage(p: Product) {
  return `Hello Super Jewellers, I would like to enquire about ${p.name}${p.code ? ` (Code: ${p.code})` : ""}.${p.price > 0 ? ` Price shown: ₹${p.price}.` : ""} Please share details and availability. Page: https://143pathankhan143-sketch.github.io/Super-jewellers-web/product.html?id=${encodeURIComponent(p.id)}`;
}
export function mobile(value: string) {
  const d = value.replace(/\D/g, "");
  return d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
}
export function validMobile(value: string) {
  return /^[6-9]\d{9}$/.test(mobile(value));
}
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function maxDate(cfg = baseConfig, now = new Date()) {
  const d = new Date(`${today(now)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + cfg.maxVisitDaysAhead);
  return d.toISOString().slice(0, 10);
}
export function realDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === value;
}
function minutes(value: string) {
  if (!/^\d{2}:\d{2}$/.test(value)) return NaN;
  const [h, m] = value.split(":").map(Number);
  return h < 24 && m < 60 ? h * 60 + m : NaN;
}
export function formatTime(t: string) {
  const [h, m] = t.split(":");
  return `${Number(h) % 12 || 12}:${m} ${Number(h) >= 12 ? "PM" : "AM"}`;
}
export function slotsForDate(date: string, cfg = baseConfig) {
  if (!realDate(date)) return [];
  const sunday = new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
  const start = minutes(sunday ? cfg.hours.sundayOpen : cfg.hours.weekdayOpen);
  const end = minutes(sunday ? cfg.hours.sundayClose : cfg.hours.weekdayClose);
  const step = positive(cfg.slotMinutes, 30),
    out: string[] = [];
  for (let t = start; t + step <= end; t += step)
    out.push(
      `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`,
    );
  return out;
}
export function validateDate(date: string, cfg = baseConfig, now = new Date()) {
  if (!realDate(date)) return "Please choose a valid date.";
  if (date < today(now)) return "Please choose today or a later date.";
  if (date > maxDate(cfg, now))
    return `Appointments can be booked up to ${cfg.maxVisitDaysAhead} days ahead.`;
  if (!slotsForDate(date, cfg).length)
    return "The showroom is closed on this date.";
  return "";
}
export function slotStatus(
  date: string,
  time: string,
  appointments: RequestRecord[],
  cfg = baseConfig,
) {
  const booked = appointments.filter(
    (a) =>
      a.date === date &&
      a.time === time &&
      ["pending", "confirmed"].includes(a.status),
  ).length;
  return {
    full: booked >= cfg.slotCapacity,
    remaining: Math.max(0, cfg.slotCapacity - booked),
  };
}
export function validateTime(
  date: string,
  time: string,
  appointments: RequestRecord[],
  cfg = baseConfig,
  now = new Date(),
) {
  if (!slotsForDate(date, cfg).includes(time))
    return "Please choose a time slot inside business hours.";
  const currentTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  if (date === today(now) && time <= currentTime)
    return "Please choose an upcoming time slot.";
  if (slotStatus(date, time, appointments, cfg).full)
    return "That time slot is full. Please pick another time.";
  return "";
}
export function saveRequest(
  kind: "reserve" | "appointment" | "custom",
  data: Omit<RequestRecord, "id" | "status" | "createdAt">,
): RequestRecord | null {
  const existing = readLocal<RequestRecord[]>(keys[kind], []);
  const list = Array.isArray(existing) ? existing : [];
  const prefix = { reserve: "R", appointment: "A", custom: "C" }[kind];
  let id: string;
  do {
    const n = new Uint32Array(1);
    crypto.getRandomValues(n);
    id = `SJ-${prefix}-${today().replace(/-/g, "").slice(2)}-${String(n[0] % 10000).padStart(4, "0")}`;
  } while (list.some((r) => r.id === id));
  const record: RequestRecord = {
    ...data,
    id,
    createdAt: new Date().toISOString(),
    status: kind === "custom" ? "new" : "pending",
  };
  return writeLocal(keys[kind], [record, ...list]) ? record : null;
}
export function requestMessage(
  kind: "reserve" | "appointment" | "custom",
  r: RequestRecord,
) {
  const intro =
    kind === "custom"
      ? "CUSTOM JEWELLERY quote"
      : kind === "reserve"
        ? "STORE VISIT RESERVATION request"
        : "STORE VISIT APPOINTMENT";
  return [
    `Hello Super Jewellers, I would like to submit a ${intro}.`,
    "",
    `Reference ID: ${r.id}`,
    `Name: ${r.name}`,
    `Mobile: ${r.phone}`,
    ...(r.products || []).map(
      (p, i) => `Piece ${i + 1}: ${p.name}${p.code ? ` (${p.code})` : ""}`,
    ),
    r.date ? `Preferred visit: ${r.date} at ${formatTime(r.time || "")}` : "",
    r.interest ? `Interested in: ${r.interest}` : "",
    r.visitors ? `Visitors: ${r.visitors}` : "",
    r.type ? `Jewellery type: ${r.type}` : "",
    r.material ? `Preferred material: ${r.material}` : "",
    r.budget ? `Budget: ${r.budget}` : "",
    r.description ? `Design: ${r.description}` : "",
    r.message || r.notes || "",
    kind === "custom"
      ? "I will share any reference photos on WhatsApp."
      : "I understand this is a request and is confirmed only by the store.",
  ]
    .filter(Boolean)
    .join("\n");
}
