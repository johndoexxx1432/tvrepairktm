import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

import * as api from "../services/apiService";
import { useToast } from "./ToastContext";
import {
  offlineAboutUsContent,
  offlineBlogPosts,
  offlineCareersInfo,
  offlineContactContent,
  offlineFaqItems,
  offlineFaqPageContent,
  offlineHeroSlides,
  offlineJobOpenings,
  offlinePrivacyPolicy,
  offlineProducts,
  offlineReviews,
  offlineServicesContent,
  offlineTermsOfUse,
  offlineWarrantyInfo,
  offlineWhyChooseUsContent,
  offlineWorksPageContent,
} from "../services/offlineFallbacks";
import {
  AboutUsPageContent,
  ServicesPageContent,
  WhyChooseUsPageContent,
  ContactPageContent,
  FAQPageContent,
  SimplePolicyContent,
  CareersPageInfo,
  WorksPageContent,
} from "../types";
import { readCache, writeCache } from "../utils/clientCache";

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
  worksPageContent: WorksPageContent | null;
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

  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const contentFetchRef = React.useRef<Promise<void> | null>(null);
  const [aboutUsContent, setAboutUsContent] =
    useState<AboutUsPageContent | null>(null);
  const [servicesContent, setServicesContent] =
    useState<ServicesPageContent | null>(null);
  const [whyChooseUsContent, setWhyChooseUsContent] =
    useState<WhyChooseUsPageContent | null>(null);
  const [contactContent, setContactContent] =
    useState<ContactPageContent | null>(null);
  const [faqPageContent, setFaqPageContent] = useState<FAQPageContent | null>(
    null,
  );
  const [privacyPolicyContent, setPrivacyPolicyContent] =
    useState<SimplePolicyContent | null>(null);
  const [termsOfUseContent, setTermsOfUseContent] =
    useState<SimplePolicyContent | null>(null);
  const [warrantyInfoContent, setWarrantyInfoContent] =
    useState<SimplePolicyContent | null>(null);
  const [careersPageInfo, setCareersPageInfo] =
    useState<CareersPageInfo | null>(null);
  const [worksPageContent, setWorksPageContent] =
    useState<WorksPageContent | null>(null);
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
  const applyOfflineFallback = useCallback(() => {
    setAboutUsContent(offlineAboutUsContent);
    setServicesContent(offlineServicesContent);
    setWhyChooseUsContent(offlineWhyChooseUsContent);
    setContactContent(offlineContactContent);
    setFaqPageContent(offlineFaqPageContent);
    setPrivacyPolicyContent(offlinePrivacyPolicy);
    setTermsOfUseContent(offlineTermsOfUse);
    setWarrantyInfoContent(offlineWarrantyInfo);
    setCareersPageInfo(offlineCareersInfo);
    setWorksPageContent(offlineWorksPageContent);
    setFaqItems(offlineFaqItems);
    setHeroSlides(offlineHeroSlides);
    setBlogPosts(offlineBlogPosts);
    setReviews(offlineReviews);
    setRepairRequests([]);
    setProducts(offlineProducts);
    setJobOpenings(offlineJobOpenings);
    setIsLoading(false);
    setHasLoadedOnce(true);
  }, []);
  const safeParseContent = <T,>(page: any, fallback: T): T => {
    if (!page) return fallback;
    const raw = page.content ?? page;

    try {
      if (typeof raw === "string")
        return { ...(fallback as any), ...JSON.parse(raw) };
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

  const hydrateFromCache = useCallback(() => {
    const cachedAbout = readCache<any>("content:about-us")?.data;
    const cachedServices = readCache<any>("content:services")?.data;
    const cachedWhyChoose = readCache<any>("content:why-choose-us")?.data;
    const cachedContact = readCache<any>("content:contact")?.data;
    const cachedFaq = readCache<any>("content:faq")?.data;
    const cachedPrivacy = readCache<any>("content:privacy-policy")?.data;
    const cachedTerms = readCache<any>("content:terms-of-use")?.data;
    const cachedWarranty = readCache<any>("content:warranty-info")?.data;
    const cachedCareers = readCache<any>("content:careers")?.data;
    const cachedWorks = readCache<any>("content:our-works")?.data;
    const cachedFaqItems = readCache<any[]>("data:faq-items")?.data;
    const cachedHeroSlides = readCache<any[]>("data:hero-slides")?.data;
    const cachedBlogPosts = readCache<any[]>("data:blog-posts")?.data;
    const cachedReviews = readCache<any[]>("data:reviews")?.data;
    const cachedProducts = readCache<any[]>("data:products")?.data;
    const cachedJobs = readCache<any[]>("data:job-openings")?.data;

    if (cachedAbout)
      setAboutUsContent(safeParseContent(cachedAbout, { title: "", body: "" }));
    if (cachedServices)
      setServicesContent(
        safeParseContent(cachedServices, { title: "", body: "" }),
      );
    if (cachedWhyChoose)
      setWhyChooseUsContent(
        safeParseContent(cachedWhyChoose, { title: "", body: "" }),
      );
    if (cachedContact)
      setContactContent(
        safeParseContent(cachedContact, { title: "", body: "" }),
      );
    if (cachedFaq) setFaqPageContent(normalizeFaqPage(cachedFaq));
    if (cachedPrivacy)
      setPrivacyPolicyContent(safeParseContent(cachedPrivacy, { content: "" }));
    if (cachedTerms)
      setTermsOfUseContent(safeParseContent(cachedTerms, { content: "" }));
    if (cachedWarranty)
      setWarrantyInfoContent(safeParseContent(cachedWarranty, { content: "" }));
    if (cachedCareers)
      setCareersPageInfo(safeParseContent(cachedCareers, { content: "" }));
    if (cachedWorks)
      setWorksPageContent(
        safeParseContent(cachedWorks, offlineWorksPageContent),
      );
    if (cachedFaqItems) setFaqItems(cachedFaqItems);
    if (cachedHeroSlides) setHeroSlides(cachedHeroSlides);
    if (cachedBlogPosts) setBlogPosts(cachedBlogPosts);
    if (cachedReviews) setReviews(cachedReviews);
    if (cachedProducts) setProducts(cachedProducts);
    if (cachedJobs) setJobOpenings(cachedJobs);

    return Boolean(
      cachedAbout ||
      cachedServices ||
      cachedWhyChoose ||
      cachedContact ||
      cachedFaq ||
      cachedPrivacy ||
      cachedTerms ||
      cachedWarranty ||
      cachedCareers ||
      cachedWorks ||
      cachedFaqItems ||
      cachedHeroSlides ||
      cachedBlogPosts ||
      cachedReviews ||
      cachedProducts ||
      cachedJobs,
    );
  }, []);

  const fetchWithFallback = useCallback(
    async <T,>(
      fn: () => Promise<T>,
      fallback: T,
      label: string,
    ): Promise<{ data: T; hadError: boolean }> => {
      const cacheKey =
        label.startsWith("content:") || label.startsWith("data:")
          ? label
          : `content:${label}`;
      try {
        const data = await fn();
        writeCache(cacheKey, data);
        return { data, hadError: false };
      } catch (err: any) {
        const cached = readCache<T>(cacheKey)?.data;
        if (cached) {
          console.warn(`Using cached data for ${label}:`, err?.message || err);
          return { data: cached, hadError: true };
        }
        console.warn(`Falling back for ${label}:`, err?.message || err);
        return { data: fallback, hadError: true };
      }
    },
    [],
  );

  const fetchContent = useCallback(
    async (showLoading = false) => {
      if (!apiAvailableRef.current) {
        applyOfflineFallback();
        return;
      }
      if (contentFetchRef.current && !showLoading)
        return contentFetchRef.current;
      if (showLoading) {
        setIsLoading(true);
      }

      const run = (async () => {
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
            productsResponse,
            jobOpeningsResponse,
            worksPageResponse,
          ] = await Promise.all([
            fetchWithFallback(
              () => api.fetchPageContent("about-us"),
              offlineAboutUsContent,
              "about-us",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("services"),
              offlineServicesContent,
              "services",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("why-choose-us"),
              offlineWhyChooseUsContent,
              "why-choose-us",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("contact"),
              offlineContactContent,
              "contact",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("faq"),
              offlineFaqPageContent,
              "faq",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("privacy-policy"),
              offlinePrivacyPolicy,
              "privacy-policy",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("terms-of-use"),
              offlineTermsOfUse,
              "terms-of-use",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("warranty-info"),
              offlineWarrantyInfo,
              "warranty-info",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("careers"),
              offlineCareersInfo,
              "careers",
            ),
            fetchWithFallback(
              () => api.fetchFAQItems(),
              offlineFaqItems,
              "data:faq-items",
            ),
            fetchWithFallback(
              () => api.fetchHeroSlides(),
              offlineHeroSlides,
              "data:hero-slides",
            ),
            fetchWithFallback(
              () => api.fetchBlogPosts(),
              offlineBlogPosts,
              "data:blog-posts",
            ),
            fetchWithFallback(
              () => api.fetchReviews(),
              offlineReviews,
              "data:reviews",
            ),
            fetchWithFallback(
              () => api.fetchProducts(),
              offlineProducts,
              "data:products",
            ),
            fetchWithFallback(
              () => api.fetchJobOpenings(),
              offlineJobOpenings,
              "data:job-openings",
            ),
            fetchWithFallback(
              () => api.fetchPageContent("our-works"),
              offlineWorksPageContent,
              "our-works",
            ),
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
            productsResponse,
            jobOpeningsResponse,
            worksPageResponse,
          ].filter((res) => res.hadError).length;
          const totalRequests = 16;

          setAboutUsContent(
            safeParseContent(about.data, { title: "", body: "" }),
          );
          setServicesContent(
            safeParseContent(services.data, { title: "", body: "" }),
          );
          setWhyChooseUsContent(
            safeParseContent(whyChoose.data, { title: "", body: "" }),
          );
          setContactContent(
            safeParseContent(contact.data, { title: "", body: "" }),
          );
          setPrivacyPolicyContent(
            safeParseContent(privacy.data, { content: "" }),
          );
          setTermsOfUseContent(safeParseContent(terms.data, { content: "" }));
          setWarrantyInfoContent(
            safeParseContent(warranty.data, { content: "" }),
          );
          setCareersPageInfo(safeParseContent(careers.data, { content: "" }));
          setWorksPageContent(
            safeParseContent(worksPageResponse.data, offlineWorksPageContent),
          );
          setFaqPageContent(normalizeFaqPage(faq.data));

          setFaqItems(faqItemsResponse.data);
          setHeroSlides(heroSlidesResponse.data);
          setBlogPosts(blogPostsResponse.data);
          setReviews(reviewsResponse.data);
          setRepairRequests([]);
          setProducts(productsResponse.data);
          setJobOpenings(jobOpeningsResponse.data);

          if (failureCount === 0) {
            // Reset error tracking; polling cadence is managed by the visibility effect.
            consecutiveFailuresRef.current = 0;
            warningToastShownRef.current = false;
          } else {
            consecutiveFailuresRef.current += 1;
            apiAvailableRef.current = true;
            if (failureCount === totalRequests) {
              apiAvailableRef.current = false;
              if (pollerRef.current) {
                clearInterval(pollerRef.current);
                pollerRef.current = null;
              }

              if (!warningToastShownRef.current) {
                warningToastShownRef.current = true;
                addToast(
                  "Backend unreachable. Showing offline demo content until you set VITE_API_BASE_URL to a working API.",
                  "warning",
                );
              }

              console.warn(
                "API calls paused after a full round of failures; offline content is now shown.",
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
                "warning",
              );
            }

            console.warn(
              "Content refresh stopped after 3 consecutive failures. Check your API availability or VITE_API_BASE_URL.",
            );
            applyOfflineFallback();
          }
        }

        if (showLoading || !hasLoadedOnce) {
          setIsLoading(false);
          setHasLoadedOnce(true);
        }
        contentFetchRef.current = null;
      })();

      contentFetchRef.current = run;
      return run;
    },
    [addToast, applyOfflineFallback, hasLoadedOnce],
  );

  useEffect(() => {
    hydrateFromCache();
    fetchContent(false);

    const restartPolling = () => {
      if (pollerRef.current) clearInterval(pollerRef.current);
      if (!apiAvailableRef.current) return;

      const intervalMs = document.hidden ? 15 * 60 * 1000 : 5 * 60 * 1000;
      pollerRef.current = setInterval(() => fetchContent(false), intervalMs);
    };

    const handleVisibilityChange = () => {
      restartPolling();
      if (!document.hidden) fetchContent(false);
    };

    restartPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (pollerRef.current) clearInterval(pollerRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchContent, hydrateFromCache]);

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
    worksPageContent,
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
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
};
