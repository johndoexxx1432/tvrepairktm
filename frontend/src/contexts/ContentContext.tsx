import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

import SkeletonPage from "../components/SkeletonPage";
import * as api from "../services/apiService";
import { useToast } from "./ToastContext";

import {
  AboutUsPageContent,
  ServicesPageContent,
  WhyChooseUsPageContent,
  ContactPageContent,
  FAQPageContent,
  SimplePolicyContent,
  CareersPageInfo,
} from "../types";

interface ContentContextType {
  aboutUsContent: AboutUsPageContent | null;
  servicesContent: ServicesPageContent | null;
  whyChooseUsContent: WhyChooseUsPageContent | null;
  contactContent: ContactPageContent | null;
  faqPageContent: FAQPageContent | null;
  privacyPolicyContent: SimplePolicyContent | null;
  termsOfUseContent: SimplePolicyContent | null;
  warrantyInfoContent: SimplePolicyContent | null;
  careersPageInfo: CareersPageInfo | null;
  faqItems: any[] | null;
  heroSlides: any[] | null;
  blogPosts: any[] | null;
  reviews: any[] | null;
  repairRequests: any[] | null;
  products: any[] | null;
  jobOpenings: any[] | null;
  isLoading: boolean;
  refetchContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const useContent = (): ContentContextType => {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used inside ContentProvider");
  return ctx;
};

export const ContentProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [aboutUsContent, setAboutUsContent] = useState<AboutUsPageContent | null>(null);
  const [servicesContent, setServicesContent] = useState<ServicesPageContent | null>(null);
  const [whyChooseUsContent, setWhyChooseUsContent] = useState<WhyChooseUsPageContent | null>(null);
  const [contactContent, setContactContent] = useState<ContactPageContent | null>(null);
  const [faqPageContent, setFaqPageContent] = useState<FAQPageContent | null>(null);
  const [privacyPolicyContent, setPrivacyPolicyContent] = useState<SimplePolicyContent | null>(null);
  const [termsOfUseContent, setTermsOfUseContent] = useState<SimplePolicyContent | null>(null);
  const [warrantyInfoContent, setWarrantyInfoContent] = useState<SimplePolicyContent | null>(null);
  const [careersPageInfo, setCareersPageInfo] = useState<CareersPageInfo | null>(null);
  const [faqItems, setFaqItems] = useState<any[] | null>(null);
  const [heroSlides, setHeroSlides] = useState<any[] | null>(null);
  const [blogPosts, setBlogPosts] = useState<any[] | null>(null);
  const [reviews, setReviews] = useState<any[] | null>(null);
  const [repairRequests, setRepairRequests] = useState<any[] | null>(null);
  const [products, setProducts] = useState<any[] | null>(null);
  const [jobOpenings, setJobOpenings] = useState<any[] | null>(null);
  const pollerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const consecutiveFailuresRef = React.useRef(0);
  const warningToastShownRef = React.useRef(false);

  const safeParseContent = <T,>(page: any, fallback: T): T => {
    if (!page) return fallback;
    const raw = page.content ?? page;

    try {
      if (typeof raw === "string") return { ...(fallback as any), ...JSON.parse(raw) };
      if (typeof raw === "object") return { ...(fallback as any), ...raw };
    } catch {}

    return fallback;
  };

  const normalizeFaqPage = (faqPage: any): FAQPageContent | null => {
    if (!faqPage) return null;
    const base: FAQPageContent = {
      title: "Frequently Asked Questions",
      header: "Find answers to common questions.",
      faqListSection: { title: "Questions", description: "", items: [] },
      geminiSection: { title: "Need help?", description: "" },
    };
    const raw = faqPage.content ?? faqPage;
    let parsed: any = {};
    try {
      parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {}
    return {
      ...base,
      ...parsed,
      faqListSection: {
        ...base.faqListSection,
        ...(parsed.faqListSection || {}),
        items: parsed.faqListSection?.items ?? parsed.items ?? [],
      },
    };
  };

  const fetchContent = useCallback(async (showLoading = false) => {
    if (showLoading || !hasLoadedOnce) {
      setIsLoading(true);
    }

    try {
      const [
        about,
        services,
        whyChoose,
        contact,
        faq,
        privacy,
        terms,
        warranty,
        careers,
        faqItemsResponse,
        heroSlidesResponse,
        blogPostsResponse,
        reviewsResponse,
        repairRequestsResponse,
        productsResponse,
        jobOpeningsResponse,
      ] = await Promise.all([
        api.fetchPageContent("about-us").catch(() => null),
        api.fetchPageContent("services").catch(() => null),
        api.fetchPageContent("why-choose-us").catch(() => null),
        api.fetchPageContent("contact").catch(() => null),
        api.fetchPageContent("faq").catch(() => null),
        api.fetchPageContent("privacy-policy").catch(() => null),
        api.fetchPageContent("terms-of-use").catch(() => null),
        api.fetchPageContent("warranty-info").catch(() => null),
        api.fetchPageContent("careers").catch(() => null),
        api.fetchFAQItems().catch(() => []),
        api.fetchHeroSlides().catch(() => []),
        api.fetchBlogPosts().catch(() => []),
        api.fetchReviews().catch(() => []),
        api.fetchRepairRequests().catch(() => []),
        api.fetchProducts().catch(() => []),
        api.fetchJobOpenings().catch(() => []),
      ]);

      setAboutUsContent(safeParseContent(about, { title: "", body: "" }));
      setServicesContent(safeParseContent(services, { title: "", body: "" }));
      setWhyChooseUsContent(safeParseContent(whyChoose, { title: "", body: "" }));
      setContactContent(safeParseContent(contact, { title: "", body: "" }));
      setPrivacyPolicyContent(safeParseContent(privacy, { content: "" }));
      setTermsOfUseContent(safeParseContent(terms, { content: "" }));
      setWarrantyInfoContent(safeParseContent(warranty, { content: "" }));
      setCareersPageInfo(safeParseContent(careers, { content: "" }));
      setFaqPageContent(normalizeFaqPage(faq));

      setFaqItems(faqItemsResponse);
      setHeroSlides(heroSlidesResponse);
      setBlogPosts(blogPostsResponse);
      setReviews(reviewsResponse);
      setRepairRequests(repairRequestsResponse);
      setProducts(productsResponse);
      setJobOpenings(jobOpeningsResponse);

      // Reset error tracking and restart polling if it was halted after failures.
      consecutiveFailuresRef.current = 0;
      warningToastShownRef.current = false;
      if (!pollerRef.current) {
        pollerRef.current = setInterval(() => fetchContent(false), 30000);
      }
    } catch (err: any) {
      addToast("Error loading content: " + err.message, "error");

      consecutiveFailuresRef.current += 1;
      if (consecutiveFailuresRef.current >= 3) {
        if (pollerRef.current) {
          clearInterval(pollerRef.current);
          pollerRef.current = null;
        }

        if (!warningToastShownRef.current) {
          warningToastShownRef.current = true;
          addToast(
            "Content refresh paused after repeated API failures. Set VITE_API_BASE_URL to a working backend.",
            "warning"
          );
        }

        console.warn(
          "Content refresh stopped after 3 consecutive failures. Check your API availability or VITE_API_BASE_URL."
        );
      }
    }

    if (showLoading || !hasLoadedOnce) {
      setIsLoading(false);
      setHasLoadedOnce(true);
    }
  }, [addToast, hasLoadedOnce]);

  useEffect(() => {
    fetchContent(true);
    pollerRef.current = setInterval(() => fetchContent(false), 30000);
    return () => {
      if (pollerRef.current) clearInterval(pollerRef.current);
    };
  }, [fetchContent]);

  const value: ContentContextType = {
    aboutUsContent,
    servicesContent,
    whyChooseUsContent,
    contactContent,
    faqPageContent,
    privacyPolicyContent,
    termsOfUseContent,
    warrantyInfoContent,
    careersPageInfo,
    faqItems,
    heroSlides,
    blogPosts,
    reviews,
    repairRequests,
    products,
    jobOpenings,
    isLoading,
    refetchContent: fetchContent,
  };

  return (
    <ContentContext.Provider value={value}>
      {children}
    </ContentContext.Provider>
  );
};
