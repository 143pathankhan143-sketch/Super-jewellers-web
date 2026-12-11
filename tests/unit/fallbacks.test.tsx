import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { baseConfig, hasDirectWhatsApp, waLink } from "../../app/src/lib/store";
import { StoreProvider } from "../../app/src/lib/context";
import { BusinessLink, FloatingContact } from "../../app/src/components/Chrome";
import { shouldUseStaticView } from "../../app/src/hooks/useExperiencePolicy";

describe("Missing configuration preserves truthful contact fallbacks", () => {
  const missingNumber = { ...baseConfig, whatsappNumber: "" };
  it("keeps the original channel URL when no direct WhatsApp number exists", () => {
    expect(waLink("test request", missingNumber)).toBe(
      baseConfig.whatsappChannelUrl,
    );
    expect(hasDirectWhatsApp(missingNumber)).toBe(false);
  });
  it("labels the channel as updates, never a delivered enquiry", () => {
    const html = renderToStaticMarkup(
      <StoreProvider initialConfig={missingNumber}>
        <FloatingContact />
      </StoreProvider>,
    );
    expect(html).toContain(baseConfig.whatsappChannelUrl);
    expect(html).toContain("WhatsApp Channel");
    expect(html).not.toContain("Chat with");
  });
  it("general contact links retain the original channel fallback", () => {
    expect(
      renderToStaticMarkup(
        <StoreProvider initialConfig={missingNumber}>
          <BusinessLink data-whatsapp-general>WhatsApp</BusinessLink>
        </StoreProvider>,
      ),
    ).toContain(baseConfig.whatsappChannelUrl);
  });
  it("hides review actions if review URL is missing", () => {
    expect(
      renderToStaticMarkup(
        <StoreProvider>
          <BusinessLink data-review-link>Rate My Shop</BusinessLink>
        </StoreProvider>,
      ),
    ).toBe("");
  });
  it("does not render unsafe review URLs", () => {
    expect(
      renderToStaticMarkup(
        <StoreProvider
          initialConfig={{ ...baseConfig, reviewUrl: "javascript:alert(1)" }}
        >
          <BusinessLink data-review-link>Rate My Shop</BusinessLink>
        </StoreProvider>,
      ),
    ).toBe("");
  });
  it("hides missing social and phone actions rather than inventing contact details", () => {
    expect(
      renderToStaticMarkup(
        <StoreProvider
          initialConfig={{ ...baseConfig, businessPhone: "", instagramUrl: "" }}
        >
          <BusinessLink data-business-phone-link>Phone</BusinessLink>
          <BusinessLink data-social="instagram">Instagram</BusinessLink>
        </StoreProvider>,
      ),
    ).toBe("");
  });
});
describe("3D quality policy", () => {
  const normal = {
    reducedMotion: false,
    saveData: false,
    cores: 8,
    memoryGB: 8,
  };
  it("permits opt-in 3D on capable devices", () =>
    expect(shouldUseStaticView(normal)).toBe(false));
  it("uses static imagery for reduced motion", () =>
    expect(shouldUseStaticView({ ...normal, reducedMotion: true })).toBe(true));
  it("uses static imagery for data saving", () =>
    expect(shouldUseStaticView({ ...normal, saveData: true })).toBe(true));
  it("uses static imagery for constrained CPU or memory", () => {
    expect(shouldUseStaticView({ ...normal, cores: 2 })).toBe(true);
    expect(shouldUseStaticView({ ...normal, memoryGB: 1 })).toBe(true);
  });
  it("does not mistake absent device APIs for a weak device", () =>
    expect(shouldUseStaticView({ reducedMotion: false, saveData: false })).toBe(
      false,
    ));
});
