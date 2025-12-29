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
  const apiAvailableRef = React.useRef(true);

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

  const fetchWithFallback = useCallback(
    async <T,>(
      fn: () => Promise<T>,
      fallback: T,
      label: string
    ): Promise<{ data: T; hadError: boolean }> => {
      try {
        const data = await fn();
        return { data, hadError: false };
      } catch (err: any) {
        console.warn(`Falling back for ${label}:`, err?.message || err);
        return { data: fallback, hadError: true };
      }
    },
    []
  );

  const fetchContent = useCallback(async (showLoading = false) => {
    if (!apiAvailableRef.current) {
      if (showLoading || !hasLoadedOnce) {
        setIsLoading(false);
        setHasLoadedOnce(true);
      }
      return;
    }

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
        fetchWithFallback(
          () => api.fetchPageContent("about-us"),
          null,
          "about-us"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("services"),
          null,
          "services"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("why-choose-us"),
          null,
          "why-choose-us"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("contact"),
          null,
          "contact"
        ),
        fetchWithFallback(() => api.fetchPageContent("faq"), null, "faq"),
        fetchWithFallback(
          () => api.fetchPageContent("privacy-policy"),
          null,
          "privacy-policy"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("terms-of-use"),
          null,
          "terms-of-use"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("warranty-info"),
          null,
          "warranty-info"
        ),
        fetchWithFallback(
          () => api.fetchPageContent("careers"),
          null,
          "careers"
        ),
        fetchWithFallback(() => api.fetchFAQItems(), [], "faq-items"),
        fetchWithFallback(() => api.fetchHeroSlides(), [], "hero-slides"),
        fetchWithFallback(() => api.fetchBlogPosts(), [], "blog-posts"),
        fetchWithFallback(() => api.fetchReviews(), [], "reviews"),
        fetchWithFallback(() => api.fetchRepairRequests(), [], "repairs"),
        fetchWithFallback(() => api.fetchProducts(), [], "products"),
        fetchWithFallback(() => api.fetchJobOpenings(), [], "job-openings"),
      ]);

      const failureCount = [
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
      ].filter((res) => res.hadError).length;

      setAboutUsContent(
        safeParseContent(about.data, { title: "", body: "" })
      );
      setServicesContent(
        safeParseContent(services.data, { title: "", body: "" })
      );
      setWhyChooseUsContent(
        safeParseContent(whyChoose.data, { title: "", body: "" })
      );
      setContactContent(
        safeParseContent(contact.data, { title: "", body: "" })
      );
      setPrivacyPolicyContent(
        safeParseContent(privacy.data, { content: "" })
      );
      setTermsOfUseContent(safeParseContent(terms.data, { content: "" }));
      setWarrantyInfoContent(
        safeParseContent(warranty.data, { content: "" })
      );
      setCareersPageInfo(safeParseContent(careers.data, { content: "" }));
      setFaqPageContent(normalizeFaqPage(faq.data));

      setFaqItems(faqItemsResponse.data);
      setHeroSlides(heroSlidesResponse.data);
      setBlogPosts(blogPostsResponse.data);
      setReviews(reviewsResponse.data);
      setRepairRequests(repairRequestsResponse.data);
      setProducts(productsResponse.data);
      setJobOpenings(jobOpeningsResponse.data);

      if (failureCount === 0) {
        // Reset error tracking and restart polling if it was halted after failures.
        consecutiveFailuresRef.current = 0;
        warningToastShownRef.current = false;
        if (!pollerRef.current) {
          pollerRef.current = setInterval(() => fetchContent(false), 30000);
        }
      } else {
        consecutiveFailuresRef.current += 1;

        if (consecutiveFailuresRef.current >= 3) {
          apiAvailableRef.current = false;
          if (pollerRef.current) {
            clearInterval(pollerRef.current);
            pollerRef.current = null;
          }

          if (!warningToastShownRef.current) {
            warningToastShownRef.current = true;
            addToast(
              "API calls disabled after repeated failures. Set VITE_API_BASE_URL to a healthy backend and reload.",
              "warning"
            );
          }

          console.warn(
            "API calls paused after 3 consecutive failure rounds to avoid console spam."
          );
        }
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
    if (!pollerRef.current && apiAvailableRef.current) {
      pollerRef.current = setInterval(() => fetchContent(false), 30000);
    }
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
