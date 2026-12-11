import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useCustomerGuidance } from "../features/site/CustomerGuidance";
import { useStore } from "../lib/context";
import {
  keys,
  hasDirectWhatsApp,
  telLink,
  maxDate,
  mobile,
  readLocal,
  requestMessage,
  saveRequest,
  slotStatus,
  slotsForDate,
  today,
  validMobile,
  validateDate,
  validateTime,
  waLink,
  formatTime,
  type Product,
  type RequestRecord,
} from "../lib/store";
type Kind = "reserve" | "appointment" | "custom";
type Picked = Pick<Product, "id" | "code" | "name">;
interface BookingState {
  date: string;
  q: string;
  selected: Picked[];
  select: (p: Product) => void;
  remove: (id: string) => void;
  image: string | null;
  removeImage: () => void;
}
const BookingContext = createContext<BookingState>({
  date: "",
  q: "",
  selected: [],
  select: () => {},
  remove: () => {},
  image: null,
  removeImage: () => {},
});
export function VisitDate(props: InputHTMLAttributes<HTMLInputElement>) {
  const { config } = useStore();
  const [bounds, setBounds] = useState<{ min?: string; max?: string }>({});
  useEffect(() => setBounds({ min: today(), max: maxDate(config) }), [config]);
  return <input {...props} {...bounds} />;
}
export function VisitTime() {
  const { date } = useContext(BookingContext),
    { config } = useStore();
  const [appointments, setAppointments] = useState<RequestRecord[]>([]);
  useEffect(() => {
    const load = () => {
      const v = readLocal<RequestRecord[]>(keys.appointment, []);
      setAppointments(Array.isArray(v) ? v : []);
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);
  const err = date ? validateDate(date, config) : "";
  return (
    <select id="f-time" name="time" required defaultValue="" key={date}>
      <option value="" disabled>
        {!date ? "Choose a date first" : err || "Select a time"}
      </option>
      {!err &&
        slotsForDate(date, config).map((t) => {
          const st = slotStatus(date, t, appointments, config),
            disabled = !!validateTime(date, t, appointments, config);
          return (
            <option key={t} value={t} disabled={disabled}>
              {formatTime(t)}
              {st.full
                ? " — full"
                : disabled
                  ? " — passed"
                  : st.remaining < config.slotCapacity
                    ? ` · ${st.remaining} left`
                    : ""}
            </option>
          );
        })}
    </select>
  );
}
export function ReservationPicker() {
  const { q, selected, select, remove } = useContext(BookingContext),
    { publicProducts: all } = useStore();
  const available = all.filter((p) => p.availability !== "unavailable");
  const list = available
    .filter(
      (p) =>
        !selected.some((x) => x.id === p.id) &&
        `${p.name} ${p.code} ${p.category}`
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .slice(0, 8);
  return (
    <>
      <div className="picker-list">
        {!available.length ? (
          <p className="picker-empty">
            The online catalogue is being photographed. You can still send a
            reservation for a piece you saw on Instagram — type its name below,
            or <a href="custom.html">ask for a custom piece</a>.
          </p>
        ) : !list.length ? (
          <p className="picker-empty">
            No matching piece. Try another name or code.
          </p>
        ) : (
          list.map((p) => (
            <button
              type="button"
              className="picker-item"
              key={p.id}
              onClick={() => select(p)}
            >
              <span className="picker-name">{p.name}</span>
              <span className="picker-meta">
                {[p.code, p.category].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))
        )}
      </div>
      <div className="selected-products" aria-live="polite">
        {!selected.length ? (
          <p className="picker-hint">
            No piece selected yet — search above to pick one (you may pick
            several).
          </p>
        ) : (
          selected.map((p) => (
            <span className="selected-chip" key={p.id}>
              {p.name} <small>{p.code}</small>
              <button
                type="button"
                onClick={() => remove(p.id)}
                aria-label={`Remove ${p.name}`}
              >
                <X size={15} />
              </button>
            </span>
          ))
        )}
      </div>
    </>
  );
}
export function ReferencePreview() {
  const { image, removeImage } = useContext(BookingContext);
  return image ? (
    <div className="reference-preview">
      <img src={image} alt="Reference preview" />
      <button type="button" aria-label="Remove image" onClick={removeImage}>
        <X size={18} />
      </button>
    </div>
  ) : null;
}
export async function resizeReference(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024)
    throw new Error("Image must be 5 MB or smaller.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Please choose a JPEG, PNG or WebP image.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 900 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image preview is unavailable in this browser.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function BookingForm({
  kind,
  children,
}: {
  kind: Kind;
  children: ReactNode;
}) {
  const { guidance } = useCustomerGuidance();
  const { config, publicProducts: all, ready } = useStore(),
    location = useLocation();
  const [date, setDate] = useState(""),
    [q, setQ] = useState(""),
    [selected, setSelected] = useState<Picked[]>([]),
    [image, setImage] = useState<string | null>(null),
    [processing, setProcessing] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [record, setRecord] = useState<RequestRecord | null>(null),
    [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null),
    successRef = useRef<HTMLDivElement>(null),
    bannerRef = useRef<HTMLDivElement>(null),
    imageJob = useRef(0),
    submitting = useRef(false),
    preselected = useRef(false);
  useEffect(() => {
    if (kind !== "reserve" || !ready || preselected.current) return;
    preselected.current = true;
    const id = new URLSearchParams(location.search).get("product");
    const p = all.find((p) => p.id === id && p.availability !== "unavailable");
    if (p) setSelected([{ id: p.id, code: p.code, name: p.name }]);
  }, [kind, ready, all, location.search]);
  useEffect(() => {
    if (record) successRef.current?.focus();
  }, [record]);
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    for (const el of form.querySelectorAll<HTMLElement>(
      "input,select,textarea",
    )) {
      const err = errors[el.id];
      el.setAttribute("aria-invalid", String(!!err));
      if (err) el.setAttribute("aria-describedby", "booking-errors");
      else el.removeAttribute("aria-describedby");
    }
    if (Object.keys(errors).length) bannerRef.current?.focus();
  }, [errors]);
  async function change(e: ChangeEvent<HTMLFormElement>) {
    const el = e.target as unknown as HTMLInputElement;
    if (el.id === "f-date") setDate(el.value);
    if (el.id === "product-search") setQ(el.value);
    if (el.id === "f-image") {
      const job = ++imageJob.current;
      setImage(null);
      const file = el.files?.[0];
      if (!file) {
        setProcessing(false);
        return;
      }
      setProcessing(true);
      try {
        const result = await resizeReference(file);
        if (job === imageJob.current) {
          setImage(result);
          setErrors((prev) => {
            const next = { ...prev };
            delete next["f-image"];
            return next;
          });
        }
      } catch (error) {
        if (job === imageJob.current) {
          setErrors({
            "f-image":
              error instanceof Error ? error.message : "Could not read image.",
          });
          el.value = "";
        }
      } finally {
        if (job === imageJob.current) setProcessing(false);
      }
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current || processing) return;
    const form = e.currentTarget;
    const value = (id: string) =>
      (
        form.querySelector<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >(`#${id}`)?.value || ""
      ).trim();
    const errors: Record<string, string> = {};
    if (value("f-name").length < 2)
      errors["f-name"] = "Please enter your full name.";
    if (!validMobile(value("f-phone")))
      errors["f-phone"] = "Please enter a valid 10-digit mobile number.";
    if (!form.querySelector<HTMLInputElement>("#f-consent")?.checked)
      errors["f-consent"] = "Please agree so the store can contact you.";
    const visitors = Number(value("f-visitors") || 1);
    if (kind !== "custom") {
      const de = validateDate(value("f-date"), config);
      if (de) errors["f-date"] = de;
      const raw = readLocal<RequestRecord[]>(keys.appointment, []);
      const te = de
        ? "Choose a valid date first."
        : validateTime(
            value("f-date"),
            value("f-time"),
            Array.isArray(raw) ? raw : [],
            config,
          );
      if (te) errors["f-time"] = te;
      if (!Number.isInteger(visitors) || visitors < 1 || visitors > 12)
        errors["f-visitors"] = "Choose between 1 and 12 visitors.";
    }
    const pieces = selected.filter((p) =>
      all.some((x) => x.id === p.id && x.availability !== "unavailable"),
    );
    if (kind === "reserve" && !pieces.length && !value("f-manual-product"))
      errors["f-manual-product"] = "Choose a piece or type its name.";
    if (kind === "custom") {
      if (!value("f-type"))
        errors["f-type"] = "Please choose a jewellery type.";
      if (!value("f-material"))
        errors["f-material"] = "Please choose a preferred material.";
      if (value("f-description").length < 10)
        errors["f-description"] =
          "Tell us more about your design (at least 10 characters).";
    }
    setErrors(errors);
    if (Object.keys(errors).length) return;
    submitting.current = true;
    setBusy(true);
    const data: Omit<RequestRecord, "id" | "status" | "createdAt"> = {
      name: value("f-name"),
      phone: mobile(value("f-phone")),
      consent: true,
    };
    if (kind === "custom")
      Object.assign(data, {
        type: value("f-type"),
        material: value("f-material"),
        description: value("f-description"),
        budget: value("f-budget"),
        image,
      });
    else
      Object.assign(data, {
        date: value("f-date"),
        time: value("f-time"),
        visitors: String(visitors),
        ...(kind === "appointment"
          ? {
              interest: value("f-interest") || "General visit",
              notes: value("f-message"),
            }
          : {
              products: [
                ...pieces,
                ...(value("f-manual-product")
                  ? [
                      {
                        id: "manual",
                        code: "",
                        name: value("f-manual-product"),
                      },
                    ]
                  : []),
              ],
              message: value("f-message"),
            }),
      });
    const saved = saveRequest(kind, data);
    if (saved) setRecord(saved);
    else {
      setErrors({
        storage:
          "Could not save on this device. Please contact us on WhatsApp using the link below.",
      });
      submitting.current = false;
    }
    setBusy(false);
  }
  function removeImage() {
    imageJob.current++;
    setImage(null);
    setProcessing(false);
    const input = formRef.current?.querySelector<HTMLInputElement>("#f-image");
    if (input) input.value = "";
  }
  const context = {
    date,
    q,
    selected,
    select: (p: Product) =>
      setSelected((prev) =>
        prev.some((x) => x.id === p.id)
          ? prev
          : [...prev, { id: p.id, code: p.code, name: p.name }],
      ),
    remove: (id: string) =>
      setSelected((prev) => prev.filter((p) => p.id !== id)),
    image,
    removeImage,
  };
  if (record)
    return (
      <div className="success-panel" ref={successRef} tabIndex={-1}>
        <div className="success-mark">
          <Check size={44} />
        </div>
        <p className="eyebrow">DRAFT SAVED · NOT SENT YET</p>
        <h2>One more step, {record.name}.</h2>
        <p className="success-lead">
          {hasDirectWhatsApp(config)
            ? "Your request is saved on this device only. Open WhatsApp and press Send so the store can receive it."
            : "Your request is saved on this device only. Direct WhatsApp messaging is not configured. Call the store with your reference number; the WhatsApp Channel is for updates, not request delivery."}
        </p>
        {guidance(
          "Keep your reference number. The store must confirm your request.",
          "तुमचा संदर्भ क्रमांक जतन करून ठेवा. तुमच्या विनंतीची पुष्टी शोरूमकडून होणे आवश्यक आहे.",
        )}
        <div className="reference-box">
          <span>YOUR REFERENCE NUMBER</span>
          <strong>{record.id}</strong>
        </div>
        <p className="success-note">
          {kind === "custom"
            ? "Reference images are not automatically attached. Please send your photo in the WhatsApp chat."
            : "This is not a confirmed reservation or appointment. The store will confirm availability with you."}
        </p>
        <div className="hero-actions">
          <a
            className="button button-gold"
            href={waLink(requestMessage(kind, record), config)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {hasDirectWhatsApp(config)
              ? "Send on WhatsApp now"
              : "Open WhatsApp Channel"}{" "}
            ↗
          </a>
          {!hasDirectWhatsApp(config) && config.businessPhone && (
            <a className="button button-ghost" href={telLink(config)}>
              Call the store ↗
            </a>
          )}
          <a className="button button-ghost" href="index.html">
            Back to home ↗
          </a>
        </div>
      </div>
    );
  return (
    <BookingContext value={context}>
      <form
        ref={formRef}
        id={kind === "custom" ? "enquiry-form" : "booking-form"}
        noValidate
        onSubmit={submit}
        onChange={change}
        aria-busy={busy || processing}
      >
        <p className="delivery-note">
          Saved on this device, then sent by you on WhatsApp. Nothing is
          delivered automatically.
        </p>
        {guidance(
          "Complete the required fields. Never enter card or payment details here.",
          "आवश्यक माहिती भरा. येथे कार्ड किंवा पेमेंटचे तपशील भरू नका.",
        )}
        {Object.keys(errors).length > 0 && (
          <div
            className="form-banner"
            role="alert"
            tabIndex={-1}
            ref={bannerRef}
            id="booking-errors"
          >
            <b>Please correct the following:</b>
            <ul>
              {Object.entries(errors).map(([id, msg]) => (
                <li key={id}>
                  {id === "storage" ? (
                    msg
                  ) : (
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        formRef.current
                          ?.querySelector<HTMLElement>(`#${id}`)
                          ?.focus();
                      }}
                    >
                      {msg}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            {errors.storage && (
              <a
                href={waLink(
                  "Hello Super Jewellers, I would like help with a store visit or custom jewellery request.",
                  config,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Contact on WhatsApp ↗
              </a>
            )}
          </div>
        )}
        <fieldset disabled={busy || processing} className="booking-fields">
          {children}
        </fieldset>
        {processing && <p role="status">Preparing your reference image…</p>}
      </form>
    </BookingContext>
  );
}
