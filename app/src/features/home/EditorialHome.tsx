import {
  ArrowDown,
  CalendarDays,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  Arrow,
  External,
  EditorialHeader,
  EditorialFooter,
  ContactBar,
} from "../site/EditorialChrome";
import { useCustomerGuidance } from "../site/CustomerGuidance";
import { useStore } from "../../lib/context";
import {
  formatPrice,
  generalMessage,
  hasDirectWhatsApp,
  productMessage,
  telLink,
  waLink,
} from "../../lib/store";
import { PreservedImage } from "../../components/PreservedImage";
import { HeroShowcase } from "../../components/HeroShowcase";
import { ConceptArtwork, type ConceptKind } from "../site/ConceptArtwork";
import { ProductImage } from "../products/ProductImage";

const categories: {
  name: string;
  note: string;
  className: string;
  art: ConceptKind;
}[] = [
  {
    name: "Gold Jewellery",
    note: "22K · 24K",
    art: "necklace",
    className: "gold",
  },
  {
    name: "Diamond Jewellery",
    note: "A CONVERSATION IN LIGHT",
    art: "diamond",
    className: "diamond",
  },
  {
    name: "Bridal Jewellery",
    note: "FOR YOUR DEFINING MOMENTS",
    art: "bridal",
    className: "bridal",
  },
  {
    name: "Silver Jewellery",
    note: "925 STERLING SILVER",
    art: "silver",
    className: "silver",
  },
  {
    name: "Rings",
    note: "THE FINISHING TOUCH",
    art: "rings",
    className: "rings",
  },
  {
    name: "Earrings",
    note: "AN EXPRESSION OF YOU",
    art: "earrings",
    className: "earrings",
  },
  {
    name: "Necklaces",
    note: "CLOSE TO YOUR HEART",
    art: "necklace",
    className: "necklaces",
  },
  {
    name: "Bangles",
    note: "A PERSONAL STATEMENT",
    art: "bangles",
    className: "bangles",
  },
];
export function EditorialHome() {
  const { config: c, publicProducts } = useStore();
  const { guidance } = useCustomerGuidance();
  const contact = waLink(generalMessage, c),
    direct = hasDirectWhatsApp(c);
  return (
    <div className="editorial-home">
      <EditorialHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="eh-hero" aria-labelledby="hero-heading">
          <div className="eh-hero-copy">
            <p className="eh-kicker">SUPER JEWELLERS · LATUR</p>
            <div className="eh-champagne-rule" />
            <h1 id="hero-heading">
              For Your
              <br />
              <em>Defining</em>
              <br />
              Moments<span>.</span>
            </h1>
            <p className="eh-hero-subtitle">
              Explore jewellery enquiries and custom-design possibilities with
              Super Jewellers, Latur.
            </p>
            <div className="eh-hero-actions">
              <a className="eh-button" href="#collections">
                Explore Collection <Arrow />
              </a>
              <External className="eh-button eh-button-outline" href={contact}>
                {direct ? "Enquire Now" : "Channel Updates"}
                <Arrow />
              </External>
            </div>
            {guidance(
              "Tell us what you have in mind. Let’s begin with a conversation.",
              "तुमच्या मनातील दागिन्यांची कल्पना आम्हाला सांगा. संवादातून सुरुवात करूया.",
            )}
            <a className="eh-scroll" href="#collections">
              <ArrowDown size={14} /> SCROLL TO EXPLORE
            </a>
          </div>
          <figure className="eh-hero-art">
            <PreservedImage
              src="assets/campaign/bridal-editorial.jpg"
              alt="AI-generated concept artwork of Indian bridal necklaces, earrings and maang tikka; not actual store inventory"
              fetchPriority="high"
              sizes="(max-width: 760px) 100vw, 56vw"
              className="eh-campaign-image"
            />
            <figcaption>AI-generated concept artwork</figcaption>
            <span className="eh-art-index">THE BRIDAL EDIT / CONCEPT 01</span>
          </figure>
        </section>
        <div className="eh-intro-strip">
          <span>GOLD · DIAMOND · SILVER</span>
          <span className="eh-strip-star" aria-hidden="true">
            ✧
          </span>
          <span>YOUR OCCASION. YOUR EXPRESSION.</span>
          <span className="eh-strip-star" aria-hidden="true">
            ✧
          </span>
          <a href="appointment.html">
            VISIT OUR SHOWROOM <Arrow />
          </a>
        </div>
        <section
          className="eh-section eh-collections"
          id="collections"
          aria-labelledby="collections-heading"
        >
          <div className="eh-section-heading" data-reveal>
            <div>
              <p className="eh-kicker">01 / THE JEWELLERY EDIT</p>
              <h2 id="collections-heading">
                An expression
                <br />
                of <em>your own.</em>
              </h2>
            </div>
            <div className="eh-heading-aside">
              <p>
                Different occasions.
                <br />A personal conversation for each.
              </p>
              <a className="eh-text-link" href="catalog.html">
                Explore the catalogue <Arrow />
              </a>
            </div>
          </div>
          {guidance(
            "Explore by category, then enquire for current pieces, specifications and prices. These panels are not stock listings.",
            "आवडीनुसार दागिन्यांचा प्रकार निवडा. सध्या उपलब्ध दागिने, तपशील आणि किंमती जाणून घेण्यासाठी चौकशी करा. हे विभाग साठ्यातील दागिन्यांची यादी नाहीत.",
          )}
          <div className="eh-category-grid">
            {categories.map((category, i) => (
              <article
                key={category.name}
                className={`eh-category eh-category-${category.className}`}
                data-reveal
              >
                <span className="eh-category-number">0{i + 1}</span>
                <ConceptArtwork
                  kind={category.art}
                  className="eh-category-art"
                  sizes={
                    i === 0
                      ? "(max-width: 760px) 88vw, 50vw"
                      : "(max-width: 760px) 88vw, 32vw"
                  }
                />
                <div className="eh-category-body">
                  <p className="eh-kicker">{category.note}</p>
                  <h3>{category.name}</h3>
                  <External
                    className="eh-category-link"
                    href={waLink(
                      `Hello Super Jewellers, I would like to enquire about ${category.name}. I understand the pictured design is AI-generated concept artwork, not an actual product listing. Please share genuine options, details and prices.`,
                      c,
                    )}
                  >
                    {direct ? "Enquire on WhatsApp" : "WhatsApp Channel"}
                    <Arrow />
                  </External>
                </div>
              </article>
            ))}
          </div>
          {publicProducts.length === 0 ? (
            <div className="eh-catalogue-note">
              <span className="eh-small-diamond" aria-hidden="true">
                ◇
              </span>
              <div>
                <h3>A more personal way to discover.</h3>
                {guidance(
                  "No verified product listings are currently published. Message us for current collection photographs and confirmed details, or visit the showroom.",
                  "सध्या संकेतस्थळावर पडताळलेल्या दागिन्यांच्या नोंदी प्रकाशित केलेल्या नाहीत. सध्याच्या कलेक्शनचे फोटो व खात्रीशीर तपशील मिळवण्यासाठी संदेश पाठवा किंवा शोरूमला भेट द्या.",
                )}
              </div>
              <External className="eh-text-link" href={contact}>
                {direct ? "Ask for collection photos" : "View channel updates"}
                <Arrow />
              </External>
            </div>
          ) : (
            <div className="eh-real-products">
              <h3>From the verified catalogue</h3>
              <div>
                {publicProducts.slice(0, 3).map((p) => (
                  <article key={p.id}>
                    <a href={`product.html?id=${encodeURIComponent(p.id)}`}>
                      <ProductImage product={p} />
                      <h4>{p.name}</h4>
                    </a>
                    <p>{formatPrice(p.price)}</p>
                    <External
                      className="eh-text-link"
                      href={waLink(productMessage(p), c)}
                    >
                      {direct ? "WhatsApp Enquiry" : "WhatsApp Channel"}
                      <Arrow />
                    </External>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
        <section
          className="eh-custom eh-section"
          id="custom"
          aria-labelledby="custom-heading"
        >
          <div className="eh-custom-art eh-custom-concept">
            <ConceptArtwork
              kind="rings"
              sizes="(max-width: 760px) 88vw, 40vw"
            />
          </div>
          <div className="eh-custom-copy" data-reveal>
            <p className="eh-kicker">02 / THE CUSTOM ATELIER</p>
            <h2 id="custom-heading">
              It begins with
              <br />
              <em>your imagination.</em>
            </h2>
            <p>
              Wedding sets, heirloom redesigns, gifting pieces or something
              entirely your own — share your design, material and budget, and
              our team will craft it for you in gold, diamond or 925 silver.
            </p>
            <ul>
              <li>Necklaces, bangles, rings, earrings &amp; pendants</li>
              <li>22K gold · diamond · 925 silver · antique finishes</li>
              <li>Reference photos welcome on WhatsApp</li>
            </ul>
            {guidance(
              "Have a sketch or reference? Share it with the team to discuss your requirements. Final feasibility, price and timing are confirmed by the store.",
              "रेखाचित्र किंवा संदर्भ फोटो आहे का? तुमची गरज समजून घेण्यासाठी तो आमच्या टीमसोबत शेअर करा. डिझाइनची शक्यता, अंतिम किंमत आणि कालावधी शोरूमकडून निश्चित केले जातील.",
            )}
            <div className="eh-hero-actions">
              <a className="eh-button" href="custom.html">
                Custom Jewellery Enquiry <Arrow />
              </a>
              <External
                className="eh-text-link"
                href={waLink(
                  "Hello Super Jewellers, I would like to discuss a custom jewellery design. I will share my idea, material and budget.",
                  c,
                )}
              >
                {direct ? "Discuss on WhatsApp" : "Channel updates"}
                <Arrow />
              </External>
            </div>
          </div>
        </section>
        <section
          className="eh-studio eh-section"
          id="studio"
          aria-labelledby="studio-heading"
        >
          <div className="eh-studio-copy" data-reveal>
            <p className="eh-kicker">03 / A STUDY IN LIGHT</p>
            <h2 id="studio-heading">
              An Experience
              <br />
              Beyond the
              <br />
              <em>Ordinary.</em>
            </h2>
            <p>
              A different perspective on form, light and detail. Open the
              interactive study to rotate and zoom.
            </p>
            <p className="eh-model-label">
              Conceptual 3D Model — Not an Actual Product.
            </p>
            {guidance(
              "This original digital ring is illustrative, not showroom inventory. For genuine pieces, enquire with our team.",
              "ही मूळ डिजिटल अंगठी केवळ संकल्पना दर्शवते; ती शोरूममधील प्रत्यक्ष दागिना नाही. खऱ्या दागिन्यांसाठी आमच्या टीमकडे चौकशी करा.",
            )}
            <External className="eh-text-link" href={contact}>
              Enquire about genuine pieces <Arrow />
            </External>
          </div>
          <HeroShowcase editorial />
        </section>
        <section
          className="eh-section eh-trust"
          id="trust"
          aria-labelledby="trust-heading"
        >
          <div className="eh-section-heading" data-reveal>
            <div>
              <p className="eh-kicker">04 / THE SUPER JEWELLERS PROMISE</p>
              <h2 id="trust-heading">
                Details matter.
                <br />
                <em>So does trust.</em>
              </h2>
            </div>
            <a className="eh-text-link" href="about.html">
              Meet the house <Arrow />
            </a>
          </div>
          <div className="eh-trust-grid">
            {[
              {
                title: "BIS Hallmarked Gold",
                text: "Certified 22K (916) and 24K gold jewellery with BIS hallmark and HUID — purity you can verify, not just believe.",
              },
              {
                title: "Transparent Pricing",
                text: "Clear weight, making charges and rates explained before you buy. No pressure, no fine print — ever.",
              },
              {
                title: "Custom Atelier",
                text: "Bring your idea, sketch or family design — our craftsmen create custom gold, diamond and silver pieces for you.",
              },
            ].map((item, i) => (
              <article key={item.title} data-reveal>
                <span className="eh-kicker">
                  0{i + 1} <Check size={15} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="eh-business-details">
            <details>
              <summary>
                Hallmark, authenticity &amp; our collections{" "}
                <ChevronDown size={18} />
              </summary>
              <div>
                <p>
                  Every gold piece we sell carries the BIS hallmark for 22K
                  (916) and 24K purity — with the HUID you can check yourself on
                  the BIS Care app. Our 925 sterling silver is stamped for
                  purity.
                </p>
                <p>
                  Authenticity certificates for gold, diamonds and stones are
                  provided on the actual pieces that carry them — ask in store
                  for the hallmark and certificate of the piece you love. We
                  never show certificates that do not belong to a real product.
                </p>
                <p>
                  From 925 silver everyday wear to bridal rani haar, antique,
                  Kuwaiti, Arbi, rose gold and 1-gram gold collections. Rani
                  haar, minilacha, traditional Maharashtrian sets and more —
                  enquire for confirmed details.
                </p>
                <p>
                  We offer 100% certified 22K &amp; 24K gold and silver
                  jewellery, crafted with a beautiful balance of modern designs
                  and traditional craftsmanship.
                </p>
                <p>
                  With transparent pricing, genuine quality, and customer-first
                  service, we are committed to building long-term trust, not
                  just selling jewellery.
                </p>
                <a className="eh-text-link" href="faq.html">
                  Read common questions <Arrow />
                </a>
              </div>
            </details>
            <details>
              <summary>
                Today’s metal rates <ChevronDown size={18} />
              </summary>
              <div>
                <div className="eh-rate-grid">
                  {["GOLD · 24K", "GOLD · 22K", "SILVER · 925"].map((rate) => (
                    <p key={rate}>
                      <span>{rate}</span>
                      <strong>On request</strong>
                    </p>
                  ))}
                </div>
                <p>
                  Gold and silver rates change every day. Call {c.businessPhone}{" "}
                  or message us on WhatsApp for today's confirmed 22K / 24K gold
                  and silver rates. GST, making charges and local premiums are
                  included only in the final in-store quote.
                </p>
                <External
                  className="eh-text-link"
                  href={waLink(
                    "Hello Super Jewellers, please share today's confirmed 22K / 24K gold and silver rates.",
                    c,
                  )}
                >
                  Ask for today’s rate <Arrow />
                </External>
              </div>
            </details>
            <details>
              <summary>
                Be Shine · ZEON · 925 Silver <ChevronDown size={18} />
              </summary>
              <div>
                <p>
                  Be Shine offers a wide range of 925 silver jewellery —
                  bracelets, pendants, rings, gifting items and the ZEON
                  collection with modern and elegant designs.
                </p>
                <p>
                  Pure 925 silver with great quality. Stylish and affordable
                  jewellery.
                </p>
                <p>BESHINE · ZEON — Best 925 silver jewellery brand</p>
                <External
                  className="eh-text-link"
                  href={waLink(
                    "Hello Super Jewellers, I would like to enquire about Be Shine / ZEON 925 silver jewellery.",
                    c,
                  )}
                >
                  Enquire about silver jewellery <Arrow />
                </External>
              </div>
            </details>
          </div>
          <div className="eh-reviews">
            <div>
              <span className="eh-review-score">
                {c.googleRating}
                <small> / 5</small>
              </span>
              <p>{c.googleReviewCount} Google reviews</p>
            </div>
            <div>
              <h3>
                Real experiences.
                <br />A local connection.
              </h3>
              <p>
                Rating as provided by the business. Read customer reviews on the
                store’s Google listing.
              </p>
            </div>
            <External className="eh-text-link" href={c.mapsUrl}>
              Read Google reviews <Arrow />
            </External>
            {/^https:\/\//i.test(c.reviewUrl) && (
              <External className="eh-text-link" href={c.reviewUrl}>
                Rate My Shop <Arrow />
              </External>
            )}
          </div>
        </section>
        <section
          className="eh-visit eh-section"
          id="visit"
          aria-labelledby="visit-heading"
        >
          <div className="eh-visit-intro" data-reveal>
            <p className="eh-kicker">05 / FIND US IN LATUR</p>
            <h2 id="visit-heading">
              Some things
              <br />
              are best
              <br />
              <em>experienced.</em>
            </h2>
            <p>
              For weddings, investments, and special moments. Get in touch with
              Super Jewellers, Latur.
            </p>
            <div className="eh-hero-actions">
              <a className="eh-button" href="appointment.html">
                <CalendarDays size={17} /> Book a Store Visit <Arrow />
              </a>
              <a className="eh-text-link" href="reserve.html">
                Reserve a piece <Arrow />
              </a>
            </div>
          </div>
          <div className="eh-visit-card">
            <span className="eh-kicker">THE SHOWROOM</span>
            <h3>Super Jewellers</h3>
            <address>{c.businessAddress}</address>
            <External className="eh-text-link" href={c.mapsUrl}>
              <MapPin size={16} />
              Get Directions <Arrow />
            </External>
            <hr />
            <span className="eh-kicker">OPENING HOURS</span>
            <p>{c.hoursDisplay}</p>
            {guidance(
              "Weekdays and Saturday mornings are typically quiet. Saturday evenings and Sunday afternoons see the heaviest foot traffic.",
              "आठवड्यातील दिवस आणि शनिवारी सकाळी सहसा कमी गर्दी असते. शनिवारी संध्याकाळी आणि रविवारी दुपारी सर्वाधिक गर्दी असते.",
            )}
            <hr />
            <div className="eh-visit-contacts">
              {c.businessPhone.trim() && (
                <a href={telLink(c)}>
                  <Phone size={16} />
                  {c.businessPhone}
                </a>
              )}
              <External href={contact}>
                <MessageCircle size={16} />
                {direct ? "WhatsApp Enquiry" : "WhatsApp Channel"}
                <Arrow />
              </External>
            </div>
            {!direct &&
              guidance(
                "The WhatsApp link opens a Channel for updates, not direct enquiry delivery. Please call the showroom.",
                "WhatsApp दुवा अपडेट्सच्या चॅनेलकडे नेतो; त्यावर थेट चौकशी पाठवली जात नाही. कृपया शोरूमला फोन करा.",
              )}
          </div>
        </section>
        <section
          className="eh-practical eh-section"
          aria-label="Showroom services"
        >
          <div>
            <p className="eh-kicker">OFFERINGS</p>
            <p>
              Gold, diamond, silver, pearl, antique, 1 gram gold, rose gold, and
              Korean jewellery.
            </p>
          </div>
          <div>
            <p className="eh-kicker">SERVICES</p>
            <p>
              Certified precious metal/stone jewellery, custom designs, and EMI
              options.
            </p>
          </div>
          <div>
            <p className="eh-kicker">PAYMENTS ACCEPTED</p>
            <p>Cash, UPI, and Net Banking.</p>
          </div>
        </section>
      </main>
      <EditorialFooter />
      <ContactBar />
    </div>
  );
}
