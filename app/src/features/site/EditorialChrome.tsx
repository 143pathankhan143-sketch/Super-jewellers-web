import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { useStore } from "../../lib/context";
import {
  generalMessage,
  hasDirectWhatsApp,
  telLink,
  waLink,
} from "../../lib/store";
import { useNavigationTransition } from "../../hooks/useCinematicAnimations";
import { useCustomerGuidance } from "./CustomerGuidance";
export function Arrow() {
  return <ArrowUpRight size={17} aria-hidden="true" />;
}
export function External({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
export function EditorialHeader() {
  const { config: c } = useStore();
  const contact = waLink(generalMessage, c),
    direct = hasDirectWhatsApp(c);
  const { marathi, switchLanguage } = useCustomerGuidance();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  useNavigationTransition(header, open);
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/index.html";
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !(e.target instanceof Element && e.target.closest("dialog[open]"))
      ) {
        setOpen(false);
        header.current
          ?.querySelector<HTMLButtonElement>(".eh-menu-toggle")
          ?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="eh-header" ref={header}>
      <a className="eh-wordmark" href="index.html">
        SUPER JEWELLERS<small>LATUR · MAHARASHTRA</small>
      </a>
      <nav
        id="editorial-navigation"
        className={`eh-nav ${open ? "is-open" : ""}`}
        aria-label="Main navigation"
        onClick={() => setOpen(false)}
      >
        <a href="index.html" aria-current={isHome ? "page" : undefined}>
          Home
        </a>
        <a
          href={isHome ? "#collections" : "catalog.html"}
          aria-current={pathname === "/catalog.html" ? "page" : undefined}
        >
          Collections
        </a>
        <a
          href="about.html"
          aria-current={pathname === "/about.html" ? "page" : undefined}
        >
          About
        </a>
        <a
          href="contact.html"
          aria-current={pathname === "/contact.html" ? "page" : undefined}
        >
          Contact
        </a>
      </nav>
      <div className="eh-header-actions">
        <button
          className="eh-language"
          type="button"
          aria-label="EN / मराठी customer guidance"
          aria-pressed={marathi}
          onClick={switchLanguage}
        >
          <span className={!marathi ? "selected" : ""}>EN</span>
          <span aria-hidden="true">/</span>
          <span lang="mr" className={marathi ? "selected" : ""}>
            मराठी
          </span>
        </button>
        <External className="eh-button eh-header-enquire" href={contact}>
          <MessageCircle size={15} />
          {direct ? "WhatsApp Enquiry" : "WhatsApp Channel"}
          <Arrow />
        </External>
        <button
          className="eh-menu-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="editorial-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function EditorialFooter() {
  const { config: c } = useStore();
  const contact = waLink(generalMessage, c),
    direct = hasDirectWhatsApp(c);
  return (
    <footer className="eh-footer">
      <div className="eh-footer-top">
        <div>
          <a className="eh-wordmark" href="index.html">
            SUPER JEWELLERS<small>LATUR · MAHARASHTRA</small>
          </a>
          <p>For Your Defining Moments.</p>
          <small>{c.legalName}</small>
        </div>
        <div>
          <span className="eh-kicker">EXPLORE</span>
          <a href="catalog.html">Catalogue</a>
          <a href="custom.html">Custom Jewellery</a>
          <a href="about.html">About Us</a>
          <a href="contact.html">Contact &amp; Directions</a>
          <a href="appointment.html">Book a Visit</a>
          <a href="reserve.html">Reserve a Piece</a>
        </div>
        <div>
          <span className="eh-kicker">INFORMATION</span>
          <a href="faq.html">FAQ</a>
          <a href="care.html">Jewellery Care</a>
          <a href="terms.html">Terms &amp; Support</a>
          <a href="privacy.html">Privacy Policy</a>
          <a href="reservation-policy.html">Reservation Policy</a>
          <a href="cancellation-policy.html">Cancellation Policy</a>
        </div>
        <div>
          <span className="eh-kicker">LET’S CONNECT</span>
          {/^https:\/\//i.test(c.instagramUrl) && (
            <External href={c.instagramUrl}>
              Instagram <Arrow />
            </External>
          )}
          {/^https:\/\//i.test(c.instagramOfficialUrl) && (
            <External href={c.instagramOfficialUrl}>
              Instagram · Official <Arrow />
            </External>
          )}
          <External href={contact}>
            {direct ? "WhatsApp us" : "Channel updates"}
            <Arrow />
          </External>
          <External href={c.whatsappChannelUrl}>
            WhatsApp Channel <Arrow />
          </External>
        </div>
      </div>
      <div className="eh-footer-bottom">
        <span>
          © {new Date().getFullYear()} SUPER JEWELLERS. ALL RIGHTS RESERVED.
        </span>
        <span>
          AI campaign artwork &amp; conceptual 3D are illustrative. Not actual
          products.
        </span>
        <a href="#main-content">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}
export function ContactBar() {
  const { config: c } = useStore();
  const contact = waLink(generalMessage, c),
    direct = hasDirectWhatsApp(c);
  useEffect(() => {
    const update = () => {
      const editing =
        document.activeElement?.closest("form,dialog[open]") ||
        document.activeElement?.matches(
          "input,textarea,select,[contenteditable=true],dialog[open] *",
        );
      const keyboard =
        window.visualViewport &&
        window.innerHeight - window.visualViewport.height > 150;
      document
        .querySelector(".editorial-home")
        ?.classList.toggle("eh-keyboard-open", !!(editing || keyboard));
    };
    window.visualViewport?.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);
  return (
    <nav className="eh-mobile-contact" aria-label="Quick contact">
      <External href={contact} className="eh-mobile-whatsapp">
        <MessageCircle size={19} />
        {direct ? "WhatsApp" : "Channel"}
      </External>
      {c.businessPhone.trim() && (
        <a href={telLink(c)}>
          <Phone size={18} />
          Call
        </a>
      )}
      <External href={c.mapsUrl}>
        <MapPin size={18} />
        Directions
      </External>
    </nav>
  );
}
