import { useEffect, type RefObject } from "react";
import { shouldUseStaticView } from "./useExperiencePolicy";
function restrainedDevice() {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return shouldUseStaticView({
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: !!device.connection?.saveData,
    cores: device.hardwareConcurrency || undefined,
    memoryGB: device.deviceMemory,
  });
}
/** All animation is enhancement: HTML remains visible if JS or GSAP fails. */
export function useCinematicAnimations(
  root: RefObject<HTMLElement | null>,
  route: string,
) {
  useEffect(() => {
    if (restrainedDevice()) return;
    let disposed = false,
      cleanup: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !root.current || restrainedDevice()) return;
        gsap.registerPlugin(ScrollTrigger);
        const scope = root.current,
          media = gsap.matchMedia();
        media.add(
          "(prefers-reduced-motion: no-preference)",
          () => {
            const interacted = new Set<HTMLElement>(),
              seen = new WeakSet<Element>();
            const context = gsap.context(() => {
              const hero = scope.querySelector(".hero-content,.eh-hero-copy");
              if (hero)
                gsap.from(hero.children, {
                  y: 18,
                  stagger: 0.07,
                  duration: 0.85,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                });
              for (const el of scope.querySelectorAll<HTMLElement>(
                "[data-reveal]",
              ))
                gsap.from(el, {
                  y: 18,
                  duration: 0.7,
                  ease: "power2.out",
                  scrollTrigger: { trigger: el, start: "top 94%", once: true },
                  clearProps: "transform",
                });
              for (const el of scope.querySelectorAll<HTMLElement>(
                ".collection-tile img,.custom-visual>img,.instagram-grid img,.eh-campaign-image",
              ))
                gsap.from(el, {
                  scale: 1.025,
                  duration: 1,
                  ease: "power2.out",
                  scrollTrigger: { trigger: el, start: "top 96%", once: true },
                  clearProps: "transform",
                });
            }, scope);
            const revealCards = () => {
              const cards = [
                ...scope.querySelectorAll<HTMLElement>(".product-card"),
              ].filter((el) => !seen.has(el));
              cards.forEach((el) => seen.add(el));
              if (cards.length)
                context.add(() => {
                  gsap.from(cards, {
                    y: 12,
                    stagger: 0.04,
                    duration: 0.45,
                    ease: "power2.out",
                    clearProps: "transform,opacity",
                  });
                });
            };
            revealCards();
            const observer = new MutationObserver(revealCards);
            observer.observe(scope, { childList: true, subtree: true });
            const buttonTween = (event: Event, raised: boolean) => {
              const target =
                event.target instanceof Element
                  ? event.target.closest<HTMLElement>(
                      ".button,.quickview-button,.eh-button",
                    )
                  : null;
              if (
                !target ||
                target.matches(":disabled") ||
                !scope.contains(target)
              )
                return;
              const related = (event as PointerEvent | FocusEvent)
                .relatedTarget;
              if (related instanceof Node && target.contains(related)) return;
              interacted.add(target);
              gsap.to(target, {
                y: raised ? -2 : 0,
                duration: 0.2,
                ease: "power2.out",
                overwrite: "auto",
              });
            };
            const enter = (e: Event) => buttonTween(e, true),
              leave = (e: Event) => buttonTween(e, false);
            scope.addEventListener("pointerover", enter);
            scope.addEventListener("pointerout", leave);
            scope.addEventListener("focusin", enter);
            scope.addEventListener("focusout", leave);
            return () => {
              observer.disconnect();
              scope.removeEventListener("pointerover", enter);
              scope.removeEventListener("pointerout", leave);
              scope.removeEventListener("focusin", enter);
              scope.removeEventListener("focusout", leave);
              const elements = [...interacted];
              gsap.killTweensOf(elements);
              if (elements.length)
                gsap.set(elements, { clearProps: "transform" });
              context.revert();
            };
          },
          scope,
        );
        cleanup = () => media.revert();
      })
      .catch(() => {
        /* Motion is optional; preserve the fully visible static page. */
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [root, route]);
}
export function useNavigationTransition(
  header: RefObject<HTMLElement | null>,
  open: boolean,
) {
  useEffect(() => {
    if (!open || restrainedDevice()) return;
    let disposed = false,
      cleanup: (() => void) | undefined;
    void import("gsap")
      .then(({ gsap }) => {
        if (disposed || !header.current || restrainedDevice()) return;
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const context = gsap.context(() => {
            gsap.from(".main-nav a,.eh-nav a", {
              y: 7,
              stagger: 0.035,
              duration: 0.3,
              ease: "power2.out",
              clearProps: "transform,opacity",
            });
          }, header);
          return () => context.revert();
        });
        cleanup = () => media.revert();
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [header, open]);
}
