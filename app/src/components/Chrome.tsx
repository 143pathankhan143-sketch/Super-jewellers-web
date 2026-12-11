import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type ElementType,
  Children,
  cloneElement,
  isValidElement,
} from "react";
import { useNavigationTransition } from "../hooks/useCinematicAnimations";
import { useLocation } from "react-router-dom";
import { Menu, X, MessageCircle } from "lucide-react";
import { useStore } from "../lib/context";
import {
  generalMessage,
  hasDirectWhatsApp,
  telLink,
  waLink,
} from "../lib/store";
const NavContext = createContext({
  open: false,
  toggle: () => {},
  close: () => {},
});
export function HeaderShell({
  children,
  ...props
}: HTMLAttributes<HTMLElement>) {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useNavigationTransition(ref, open);
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 12);
    const close = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        open &&
        !(e.target instanceof Element && e.target.closest("dialog[open]"))
      ) {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
      }
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <NavContext
      value={{
        open,
        toggle: () => setOpen(!open),
        close: () => setOpen(false),
      }}
    >
      <header
        {...props}
        ref={ref}
        className={`${props.className || ""} ${scrolled ? "scrolled" : ""}`}
      >
        {children}
      </header>
    </NavContext>
  );
}
export function MenuToggle() {
  const { open, toggle } = useContext(NavContext);
  return (
    <button
      className="menu-toggle"
      type="button"
      aria-label={open ? "Close navigation" : "Open navigation"}
      aria-expanded={open}
      aria-controls="main-navigation"
      onClick={toggle}
    >
      {open ? <X size={22} /> : <Menu size={22} />}
    </button>
  );
}
export function Navigation({ children }: { children: ReactNode }) {
  const { open, close } = useContext(NavContext),
    location = useLocation();
  return (
    <nav
      id="main-navigation"
      className={`main-nav ${open ? "open" : ""}`}
      aria-label="Main navigation"
      onClick={close}
    >
      {Children.map(children, (child) => {
        if (!isValidElement<AnchorHTMLAttributes<HTMLAnchorElement>>(child))
          return child;
        return cloneElement(child, {
          "aria-current": location.pathname.endsWith(child.props.href || "!")
            ? "page"
            : undefined,
        });
      })}
    </nav>
  );
}
export function Year() {
  return <span>{new Date().getFullYear()}</span>;
}
type DataProps = { [key: `data-${string}`]: string | boolean | undefined };
export function BusinessLink({
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & DataProps) {
  const { config: c } = useStore();
  let href = props.href,
    content = children;
  if ("data-whatsapp-general" in props) href = waLink(generalMessage, c);
  if ("data-business-phone-link" in props) {
    if (!c.businessPhone.trim()) return null;
    href = telLink(c);
    content = Children.toArray(children).some(isValidElement)
      ? Children.map(children, (child) =>
          isValidElement<{ children: ReactNode }>(child) && child.type === "b"
            ? cloneElement(child, {}, c.businessPhone)
            : child,
        )
      : c.businessPhone;
  }
  if ("data-map-link" in props) href = c.mapsUrl;
  if ("data-whatsapp-channel" in props) href = c.whatsappChannelUrl;
  if ("data-social" in props) {
    const key = `${props["data-social"]}Url` as keyof typeof c;
    const url = c[key];
    if (typeof url !== "string" || !url.startsWith("https://")) return null;
    href = url;
  }
  if ("data-review-link" in props) {
    if (!/^https:\/\//i.test(c.reviewUrl)) return null;
    href = c.reviewUrl;
  }
  const external = href?.startsWith("https://");
  return (
    <a
      {...props}
      href={href}
      target={external ? "_blank" : props.target}
      rel={external ? "noopener noreferrer" : props.rel}
    >
      {content}
    </a>
  );
}
export function BusinessText({
  as: Tag = "span",
  children,
  ...props
}: HTMLAttributes<HTMLElement> & DataProps & { as?: ElementType }) {
  const { config: c } = useStore();
  let text = children;
  if ("data-business-address" in props) text = c.businessAddress;
  if ("data-business-address-short" in props) text = c.businessAddressShort;
  if ("data-hours" in props) text = c.hoursDisplay;
  if ("data-google-rating" in props) text = `${c.googleRating} / 5`;
  if ("data-google-review-count" in props)
    text = `${c.googleReviewCount} Google reviews`;
  return <Tag {...props}>{text}</Tag>;
}
export function FloatingContact() {
  const { config } = useStore();
  return (
    <a
      className="whatsapp-float"
      href={waLink(generalMessage, config)}
      aria-label={
        hasDirectWhatsApp(config)
          ? "Chat with Super Jewellers on WhatsApp"
          : "WhatsApp Channel — Super Jewellers updates"
      }
      target="_blank"
      rel="noopener noreferrer"
    >
      <MessageCircle size={24} />
      <span>{hasDirectWhatsApp(config) ? "WhatsApp" : "WhatsApp Channel"}</span>
    </a>
  );
}
