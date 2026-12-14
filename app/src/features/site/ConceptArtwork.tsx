import { PreservedImage } from "../../components/PreservedImage";
import { useStore } from "../../lib/context";
import { hasDirectWhatsApp, waLink } from "../../lib/store";
import { useCustomerGuidance } from "./CustomerGuidance";

/** Decorative inspiration only. These assets must never seed the real product catalogue. */
export const conceptArtwork = {
  necklace: {
    src: "assets/campaign/concept-necklace.jpg",
    title: "Necklace concept",
    description: "Indian gold-tone bridal necklace with intricate detailing",
  },
  diamond: {
    src: "assets/campaign/concept-diamond-ring.jpg",
    title: "Solitaire ring concept",
    description: "Silver-tone solitaire-style ring on an ivory display",
  },
  silver: {
    src: "assets/campaign/concept-silver-pendant.jpg",
    title: "Pendant concept",
    description: "Silver-tone floral pendant and fine chain",
  },
  rings: {
    src: "assets/campaign/concept-gold-rings.jpg",
    title: "Ring concepts",
    description: "Two gold-tone rings with floral and openwork detailing",
  },
  earrings: {
    src: "assets/campaign/concept-earrings.jpg",
    title: "Earring concept",
    description: "Indian jhumka-style earrings with delicate drop details",
  },
  bangles: {
    src: "assets/campaign/concept-bangles.jpg",
    title: "Bangle concept",
    description: "A pair of ornate gold-tone bangles",
  },
  bridal: {
    src: "assets/campaign/bridal-editorial.jpg",
    title: "Bridal concept",
    description: "Indian bridal jewellery campaign portrait",
  },
} as const;
export type ConceptKind = keyof typeof conceptArtwork;
export function ConceptArtwork({
  kind,
  className = "",
  sizes = "(max-width: 760px) 88vw, 30vw",
}: {
  kind: ConceptKind;
  className?: string;
  sizes?: string;
}) {
  const artwork = conceptArtwork[kind];
  return (
    <figure className={`concept-artwork ${className}`}>
      <PreservedImage
        src={artwork.src}
        alt={`AI-generated concept artwork: ${artwork.description}. Not an actual Super Jewellers product.`}
        loading="lazy"
        sizes={sizes}
      />
      <figcaption>AI-generated concept artwork</figcaption>
    </figure>
  );
}
export function ConceptGallery({ compact = false }: { compact?: boolean }) {
  const { config } = useStore();
  const { guidance } = useCustomerGuidance();
  const kinds: ConceptKind[] = compact
    ? ["necklace", "rings"]
    : ["necklace", "rings", "earrings", "bangles", "silver", "diamond"];
  return (
    <section
      className={`concept-gallery ${compact ? "is-compact" : ""}`}
      aria-label="AI jewellery design inspiration"
    >
      <p className="eh-kicker">DESIGN INSPIRATION · NOT INVENTORY</p>
      <h2>
        Ideas to begin <em>a conversation.</em>
      </h2>
      {guidance(
        "These AI-generated visuals are illustrative design concepts, not products for sale or proof of availability. Ask the showroom for genuine photographs, material details and prices.",
        "हे AI-निर्मित फोटो केवळ डिझाइनच्या कल्पना आहेत. ते विक्रीसाठीचे दागिने किंवा उपलब्धतेचा पुरावा नाहीत. प्रत्यक्ष दागिन्यांचे फोटो, धातूचे तपशील आणि किंमतींसाठी शोरूमकडे चौकशी करा.",
      )}
      <div className="concept-gallery-grid">
        {kinds.map((kind) => (
          <article key={kind}>
            <ConceptArtwork
              kind={kind}
              sizes={
                compact
                  ? "(max-width: 760px) 40vw, 15vw"
                  : "(max-width: 760px) 88vw, 28vw"
              }
            />
            <h3>{conceptArtwork[kind].title}</h3>
            <a
              className="eh-text-link"
              href={waLink(
                `Hello Super Jewellers, I saw the AI-generated ${conceptArtwork[kind].title.toLowerCase()} on your website. I understand it is illustrative, not an actual product listing. Please share genuine jewellery options and details.`,
                config,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              {hasDirectWhatsApp(config)
                ? "Discuss this inspiration ↗"
                : "WhatsApp Channel ↗"}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
