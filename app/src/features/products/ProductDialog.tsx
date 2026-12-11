import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { useStore } from "../../lib/context";
import {
  availability,
  formatPrice,
  hasDirectWhatsApp,
  productMessage,
  waLink,
  type Product,
} from "../../lib/store";
import { ProductImage } from "./ProductImage";
export default function ProductDialog({
  product: p,
  onClose,
  returnFocus,
}: {
  product: Product;
  onClose: () => void;
  returnFocus: HTMLButtonElement | null;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    close = useRef<HTMLButtonElement>(null),
    id = useId();
  const [index, setIndex] = useState(0),
    { config } = useStore();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    close.current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (returnFocus?.isConnected) returnFocus.focus();
    };
  }, [returnFocus]);
  function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const nodes = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
      ),
    ].filter((el) => el.getClientRects().length > 0);
    const first = nodes[0],
      last = nodes.at(-1);
    if (!first) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return (
    <dialog
      onKeyDown={trapFocus}
      ref={ref}
      className="product-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="product-dialog-content">
        <button
          ref={close}
          type="button"
          className="dialog-close"
          aria-label="Close product preview"
          onClick={onClose}
        >
          <X size={22} />
        </button>
        <div className="quickview-gallery">
          <ProductImage product={p} index={index} />
          {p.images.length > 1 && (
            <div
              className="quickview-thumbs"
              role="group"
              aria-label="Preview photographs"
            >
              {p.images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                >
                  Photo {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="quickview-details">
          <p className="eyebrow">{p.category} · SUPER JEWELLERS</p>
          <h2 id={`${id}-title`}>{p.name}</h2>
          {p.code && <p className="product-code">{p.code}</p>}
          <p className="product-detail-price">{formatPrice(p.price)}</p>
          <p id={`${id}-description`}>
            {p.description ||
              "Visit the showroom to view this piece and request full details."}
          </p>
          <p>{availability[p.availability]}</p>
          <div className="hero-actions">
            <a
              className="button button-gold"
              href={`product.html?id=${encodeURIComponent(p.id)}`}
            >
              View full details ↗
            </a>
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
            {p.availability !== "unavailable" && (
              <a
                className="text-link"
                href={`reserve.html?product=${encodeURIComponent(p.id)}`}
              >
                Reserve this jewellery ↗
              </a>
            )}
          </div>
          <p className="product-fineprint">
            Enquiry only. No online purchase or confirmed reservation.
          </p>
        </div>
      </div>
    </dialog>
  );
}
