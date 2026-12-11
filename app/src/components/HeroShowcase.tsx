import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Gem, RotateCcw, X } from "lucide-react";
import { useExperiencePolicy } from "../hooks/useExperiencePolicy";
import { PreservedImage } from "./PreservedImage";
import type { StudioView } from "../features/3d/types";
const Scene = lazy(() => import("../features/3d/JewelleryScene"));
class ShowcaseBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function HeroShowcase({ editorial = false }: { editorial?: boolean }) {
  const [active, setActive] = useState(false),
    [supported, setSupported] = useState(false),
    [failed, setFailed] = useState(false),
    [angle, setAngle] = useState(0),
    [visible, setVisible] = useState(true),
    [pageVisible, setPageVisible] = useState(true),
    [loaded, setLoaded] = useState(false),
    [view, setView] = useState<StudioView>("gold");
  const policy = useExperiencePolicy(),
    ref = useRef<HTMLElement>(null);
  const onReady = useCallback(() => setLoaded(true), []),
    onFailure = useCallback(() => setFailed(true), []);
  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    update();
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => setVisible(entry.isIntersecting),
            { rootMargin: "100px" },
          )
        : null;
    if (ref.current) io?.observe(ref.current);
    return () => {
      document.removeEventListener("visibilitychange", update);
      io?.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!policy.ready) return;
    if (policy.constrained) {
      setActive(false);
      setSupported(false);
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2");
      setSupported(!!gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setSupported(false);
    }
  }, [policy.ready, policy.constrained]);
  const showScene = active && !failed && !policy.constrained;
  return (
    <aside
      ref={ref}
      className={`hero-showcase ${showScene ? "is-active" : ""}`}
      aria-label="Decorative 3D jewellery design study"
    >
      <div className="showcase-viewport">
        {showScene ? (
          <ShowcaseBoundary onError={onFailure}>
            <Suspense
              fallback={
                <div className="showcase-loading" role="status">
                  Opening the atelier…
                </div>
              }
            >
              <Scene
                emerald={editorial}
                angle={angle}
                visible={visible && pageVisible}
                mobile={policy.mobile}
                view={view}
                onFailure={onFailure}
                onReady={onReady}
              />
            </Suspense>
            {!loaded && (
              <span className="model-loading" role="status">
                Loading the design study…
              </span>
            )}
          </ShowcaseBoundary>
        ) : (
          <PreservedImage
            src={
              editorial
                ? "assets/campaign/concept-ring.svg"
                : "assets/royal-diamond.jpg"
            }
            alt={
              editorial
                ? "Illustrative conceptual ring drawing — not an actual product"
                : "Original diamond collection campaign artwork — not a stock photograph"
            }
            loading="lazy"
          />
        )}
        {!showScene && (
          <div className="showcase-overlay">
            <Gem size={26} />
            <span>THE ATELIER</span>
            <p>A study in light.</p>
            {supported && !policy.constrained && !failed && (
              <button
                type="button"
                className="button button-gold"
                onClick={() => {
                  setLoaded(false);
                  setActive(true);
                }}
              >
                Explore in 3D ↗
              </button>
            )}
            {failed && (
              <p role="status">
                3D is unavailable. Illustrative artwork is shown instead.
              </p>
            )}
            {policy.constrained && (
              <small>
                {policy.reducedMotion
                  ? "Static view · reduced motion"
                  : "Static view · device or data-saving preference"}
              </small>
            )}
          </div>
        )}
      </div>
      <div className="showcase-caption">
        <span>
          {editorial
            ? "CONCEPTUAL 3D MODEL — NOT AN ACTUAL PRODUCT"
            : "DESIGN STUDY · NOT INVENTORY"}
        </span>
        <small>
          {showScene
            ? "Original conceptual model. Not an item for sale."
            : editorial
              ? "Illustrative static concept. Open 3D to interact."
              : "Campaign artwork. Discover actual pieces in store."}
        </small>
      </div>
      {showScene && (
        <>
          <div
            className="studio-views"
            role="group"
            aria-label="Design study camera views"
          >
            <button
              type="button"
              aria-pressed={view === "gold"}
              onClick={() => setView("gold")}
            >
              Gold band
            </button>
            <button
              type="button"
              aria-pressed={view === "setting"}
              onClick={() => setView("setting")}
            >
              Stone setting
            </button>
          </div>
          <div className="showcase-controls">
            <label htmlFor="showcase-rotation">Rotate</label>
            <input
              id="showcase-rotation"
              type="range"
              min="-180"
              max="180"
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              aria-valuetext={`${angle} degrees`}
            />
            <button
              type="button"
              aria-label="Reset 3D view"
              onClick={() => {
                setAngle(0);
                setView("gold");
              }}
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              aria-label="Close 3D view"
              onClick={() => setActive(false)}
            >
              <X size={18} />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
