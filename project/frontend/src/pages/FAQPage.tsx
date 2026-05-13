import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { FAQItem as FAQItemType } from "../types";
//import GeminiFAQ from "../components/GeminiFAQ";
import { useData } from "@/contexts/DataContext";
import { useContent } from "@/contexts/ContentContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { SEO, createFAQJsonLd } from "@/seo/SEO";

interface AccordionItemProps {
  faq: FAQItemType;
  isOpen: boolean;
  onClick: () => void;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ faq, isOpen, onClick }) => {
  return (
    <div className="border-b border-gray-200 last:border-b-0 rounded-lg mb-1 bg-white shadow-md hover:shadow-lg transition-shadow duration-300">
      <h2>
        <button
          type="button"
          className="flex items-center justify-between w-full px-0.5 py-0.5 text-left font-semibold text-gray-800 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-opacity-75 transition-colors duration-200"
          onClick={onClick}
          aria-expanded={isOpen}
          aria-controls={`faq-content-${faq.id}`}
        >
          <span className="flex-1 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]">
            {faq.question}
          </span>
          <svg
            className={`w-4 h-4 transform transition-transform duration-300 text-gray-400 ${isOpen ? "rotate-180 text-blue-600" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </h2>
      <div
        id={`faq-content-${faq.id}`}
        className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? "max-h-[500px]" : "max-h-0"}`}
      >
        <div className="px-0.5 py-0.5 bg-gray-50 text-gray-600 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed">
          {faq.answer}
        </div>
      </div>
    </div>
  );
};

const FAQPage: React.FC = () => {
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null);
  const { faqItems, isLoading } = useData();
  const { faqPageContent } = useContent();

  // Debug: Log faqPageContent to inspect its structure and content
  useEffect(() => {
    console.log("📝 FAQPage: faqPageContent received:", faqPageContent);
    if (faqPageContent && typeof faqPageContent === "object") {
      console.log("📝 FAQPage: FAQ title:", faqPageContent.title);
      console.log("📝 FAQPage: FAQ header:", faqPageContent.header);
      console.log("📝 FAQPage: FAQ faqListSection:", faqPageContent.faqListSection);
      console.log("📝 FAQPage: FAQ geminiSection:", faqPageContent.geminiSection);
    } else {
      console.log("📝 FAQPage: faqPageContent is null or not an object");
    }
  }, [faqPageContent]);

  const handleAccordionClick = (faqId: string) => {
    setOpenAccordionId(openAccordionId === faqId ? null : faqId);
  };

  const sortedFaqItems = [...faqItems].sort((a, b) => a.order - b.order);

  // Background style for header
  const headerStyle: React.CSSProperties = faqPageContent?.header?.backgroundImageUrl
    ? { backgroundImage: `url(${faqPageContent.header.backgroundImageUrl})` }
    : { backgroundColor: "#2c3e50" };

  const fallbackFaqs = [
    {
      question: "Do you provide home TV repair service in Kathmandu?",
      answer: "Yes, home service is available across Kathmandu Valley when the issue can be diagnosed or repaired on-site.",
    },
    {
      question: "Which TV brands do you repair?",
      answer: "We support Sony, Samsung, LG, Mi, Android TV, LED, LCD, OLED and other common television brands and types.",
    },
    {
      question: "How long does a TV repair take?",
      answer: "Repair duration depends on the fault, brand and parts availability. Diagnosis helps confirm the expected timeline.",
    },
  ];
  const schemaFaqs = sortedFaqItems.length > 0
    ? sortedFaqItems.map((faq) => ({ question: faq.question, answer: faq.answer }))
    : fallbackFaqs;

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-128px)]">
      <SEO
        title="TV Repair FAQs Kathmandu | Cost, Warranty, Brands & Home Service"
        description="Answers about TV repair cost, home service areas, repair duration, warranty, supported brands and common TV problems in Kathmandu."
        keywords={["TV repair cost Kathmandu", "home TV repair Kathmandu", "TV brands supported Kathmandu", "TV repair warranty"]}
        canonicalPath="/faq"
        structuredData={createFAQJsonLd(schemaFaqs)}
      />
      <div
        className="w-full px-0.5 py-0.5 bg-cover bg-center relative text-white overflow-hidden min-h-[200px] flex flex-col justify-center items-center rounded-lg shadow-lg"
        style={headerStyle}
        role="banner"
        aria-label="FAQ Header"
      >
        {faqPageContent?.header?.backgroundImageUrl && (
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 z-0 rounded-lg"></div>
        )}
        <div className="relative z-10 max-w-[98%] mx-auto px-0.5 text-center">
          <h1 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold tracking-tight text-white mt-0.5 mb-0.5">
            {faqPageContent?.header?.title || "Frequently Asked Questions"}
          </h1>
          <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-200 max-w-2xl mx-auto mt-0.5 mb-0.5">
            {faqPageContent?.header?.subtitle || "Find answers to common questions or ask our AI assistant for help."}
          </p>
        </div>
      </div>

      <div className="max-w-[98%] mx-auto px-0.5 py-7">
        {isLoading && sortedFaqItems.length === 0 ? (
          <div className="flex justify-center items-center min-h-[200px]">
            <LoadingSpinner />
          </div>
        ) : (
          <>
            <section className="my-7 bg-white rounded-lg shadow-lg">
              <div className="px-0.5 py-0.5">
                <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-gray-800 text-center mt-0.5 mb-0.5">
                  {faqPageContent?.faqListSection?.title || "Frequently Asked Questions"}
                </h2>
                {sortedFaqItems.map((faq) => (
                  <AccordionItem
                    key={faq.id}
                    faq={faq}
                    isOpen={openAccordionId === faq.id}
                    onClick={() => handleAccordionClick(faq.id)}
                  />
                ))}
              </div>
            </section>

            <section className="my-7 bg-white rounded-lg shadow-lg">
              <div className="px-0.5 py-0.5">
                <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-gray-800 text-center mt-0.5 mb-0.5">
                  {faqPageContent?.geminiSection?.title || "Ask Our AI Assistant"}
                </h2>
               
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default FAQPage;
