import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
interface GuidanceState {
  marathi: boolean;
  switchLanguage: () => void;
  guidance: (en: string, mr: string) => ReactNode;
}
const GuidanceContext = createContext<GuidanceState>({
  marathi: false,
  switchLanguage: () => {},
  guidance: (en) => (
    <p className="eh-guidance" lang="en">
      {en}
    </p>
  ),
});
export function CustomerGuidanceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [marathi, setMarathi] = useState(false);
  useEffect(() => {
    try {
      setMarathi(localStorage.getItem("sj_guidance_language") === "mr");
    } catch {
      /* English remains available without storage. */
    }
  }, []);
  function switchLanguage() {
    setMarathi((value) => {
      try {
        localStorage.setItem("sj_guidance_language", value ? "en" : "mr");
      } catch {
        /* Session state still works. */
      }
      return !value;
    });
  }
  const guidance = (en: string, mr: string) => (
    <p className="eh-guidance" lang={marathi ? "mr" : "en"}>
      {marathi ? mr : en}
    </p>
  );
  return (
    <GuidanceContext value={{ marathi, switchLanguage, guidance }}>
      {children}
    </GuidanceContext>
  );
}
export const useCustomerGuidance = () => useContext(GuidanceContext);
const help: Record<string, [string, string]> = {
  "about.html": [
    "Discover the house, then contact the showroom for genuine jewellery details.",
    "आमच्याविषयी जाणून घ्या. प्रत्यक्ष दागिन्यांच्या तपशीलांसाठी शोरूमशी संपर्क साधा.",
  ],
  "contact.html": [
    "Call, enquire on WhatsApp or use Get Directions to plan your visit. The address and hours below are unchanged.",
    "भेटीचे नियोजन करण्यासाठी फोन करा, WhatsApp वर चौकशी करा किंवा Get Directions निवडा. खाली शोरूमचा पत्ता व वेळा दिल्या आहेत.",
  ],
  "catalog.html": [
    "Only verified product listings appear here. Enquire for current availability and the final price; no online payment is taken.",
    "येथे केवळ पडताळलेल्या दागिन्यांच्या नोंदी दाखवल्या जातात. सध्याची उपलब्धता व अंतिम किंमत जाणून घेण्यासाठी चौकशी करा. येथे ऑनलाइन पैसे घेतले जात नाहीत.",
  ],
  "product.html": [
    "Ask about this piece using WhatsApp. Its name, code when available and page link are included in your prepared message.",
    "या दागिन्याबद्दल WhatsApp वर चौकशी करा. तयार संदेशात दागिन्याचे नाव, उपलब्ध असल्यास कोड आणि या पानाचा दुवा समाविष्ट असतो.",
  ],
  "reserve.html": [
    "Complete the details to save a draft on this device. Then open WhatsApp and press Send. Only the store can confirm a reservation.",
    "तपशील भरून या उपकरणावर मसुदा जतन करा. त्यानंतर WhatsApp उघडून Send दाबा. आरक्षणाची पुष्टी फक्त शोरूमकडून केली जाते.",
  ],
  "appointment.html": [
    "Choose a date and time within store hours. Saving the form is not confirmation: open WhatsApp and send the request to the team.",
    "शोरूमच्या वेळेत तारीख व वेळ निवडा. फॉर्म जतन केल्याने भेट निश्चित होत नाही. WhatsApp उघडून टीमला विनंती पाठवा.",
  ],
  "custom.html": [
    "Describe your idea, preferred material and budget. Reference photos stay on your device; attach them separately in WhatsApp.",
    "तुमची कल्पना, आवडीचे धातू व बजेट नमूद करा. संदर्भ फोटो तुमच्या उपकरणावर राहतात; ते WhatsApp वर स्वतंत्रपणे जोडा.",
  ],
  "faq.html": [
    "Find answers below, or contact the showroom for guidance specific to your enquiry.",
    "खाली तुमच्या प्रश्नांची उत्तरे पहा. तुमच्या चौकशीसंबंधी अधिक मार्गदर्शनासाठी शोरूमशी संपर्क साधा.",
  ],
  "care.html": [
    "Read the care guidance below. For a specific piece or repair, ask the showroom before attempting any treatment.",
    "खालील निगा राखण्याच्या सूचना वाचा. विशिष्ट दागिना किंवा दुरुस्तीबाबत कोणतीही प्रक्रिया करण्यापूर्वी शोरूमचा सल्ला घ्या.",
  ],
};
export function PageGuidance({ page }: { page: string }) {
  const { guidance } = useCustomerGuidance();
  const text = help[page] || [
    "Please read this policy before making an enquiry. Contact the showroom if you need clarification.",
    "चौकशी करण्यापूर्वी कृपया हे धोरण वाचा. स्पष्टीकरण हवे असल्यास शोरूमशी संपर्क साधा.",
  ];
  return (
    <aside className="eh-help-band" aria-label="Customer guidance">
      {guidance(...(text as [string, string]))}
    </aside>
  );
}
