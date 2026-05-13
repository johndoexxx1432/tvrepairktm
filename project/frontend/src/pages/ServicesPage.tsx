import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { Link } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import ServiceHeaderSlider from "../components/ServiceHeaderSlider";
import BrandLogoSlider from "../components/BrandLogoSlider";
import ServiceIconMap from "../components/ServiceIconMap";
import StarRating from "../components/StarRating";
import { SERVICE_LANDING_PAGES } from "@/config/site";

interface TempServicesPageContent {
  header: {
    title: string;
    subtitle?: string;
    backgroundImageUrl?: string;
    backgroundVideoUrl?: string;
  };
  serviceItems: Array<{
    id: string;
    order: number;
    title: string;
    description: string;
    iconIdentifier: string;
    imageUrl?: string;
  }>;
  serviceItemsSection: {
    title: string;
    backgroundImageUrl?: string;
  };
  serviceItemsImageSection?: {
    title: string;
    description: string;
    imageUrl: string;
    ctaText?: string;
    ctaLink?: string;
  };
  supportedBrands: Array<{
    id: string;
    name: string;
    logoUrl: string;
    order: number;
  }>;
  supportedBrandsSection: {
    title: string;
    backgroundImageUrl?: string;
  };
  closingCta: {
    title: string;
    description: string;
    ctaText: string;
    ctaLink?: string;
    backgroundImageUrl?: string;
  };
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}

const ErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasError, setHasError] = useState(false);
  useEffect(() => {
    const errorHandler = (error: ErrorEvent) => {
      console.error("ErrorBoundary caught:", error);
      setHasError(true);
    };
    window.addEventListener("error", errorHandler);
    return () => window.removeEventListener("error", errorHandler);
  }, []);
  if (hasError) {
    return <div>Something went wrong. Please try again later.</div>;
  }
  return <>{children}</>;
};

const ServicesPage: React.FC = () => {
  const { servicesContent, contactContent, isLoading: isContentLoading } = useContent();
  const { reviews, isLoading: isDataLoading } = useData();

  const sanitizeImageUrl = (url?: string) => {
    if (!url) return undefined;
    const normalizedUrl = url.trim();
    const legacyRepairImagePattern = /(?:^|\/)images\/repair[1-3]\.jpg$/i;
    return legacyRepairImagePattern.test(normalizedUrl) ? undefined : normalizedUrl;
  };

  const safeReviews = Array.isArray(reviews) ? reviews : [];
  const businessReviews = safeReviews.filter(r => (r.targetType === "repair" || r.targetType === "general") && r.isApproved);
  const reviewCount = businessReviews.length;
  const averageRating = reviewCount > 0
    ? (businessReviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviewCount).toFixed(1)
    : "0";

  const safeServiceItems = Array.isArray(servicesContent?.serviceItems) ? servicesContent.serviceItems : [];
  const sanitizedServiceItems = safeServiceItems.map((item) => ({
    ...item,
    imageUrl: sanitizeImageUrl(item.imageUrl),
  }));

  const sanitizedServiceItemsImageSection = servicesContent?.serviceItemsImageSection
    ? {
        ...servicesContent.serviceItemsImageSection,
        imageUrl: sanitizeImageUrl(servicesContent.serviceItemsImageSection.imageUrl),
      }
    : undefined;

  const adaptedServicesContent = {
    ...servicesContent,
    serviceItems: sanitizedServiceItems,
    header: {
      title: servicesContent?.header?.title || servicesContent?.title || "Our Services",
      subtitle: servicesContent?.header?.subtitle || (servicesContent?.body ? servicesContent.body.substring(0, 150) + "..." : "Professional TV Repair Services in Kathmandu")
    },
    serviceItemsSection: {
      title: servicesContent?.serviceItemsSection?.title || "Our Services",
      backgroundImageUrl: servicesContent?.serviceItemsSection?.backgroundImageUrl || ""
    },
    serviceItemsImageSection: sanitizedServiceItemsImageSection,
    closingCta: {
      title: servicesContent?.closingCta?.title || "Ready to Get Your TV Fixed?",
      description: servicesContent?.closingCta?.description || "Contact us today for fast, reliable service.",
      ctaText: servicesContent?.closingCta?.ctaText || "Get Quote",
      ctaLink: servicesContent?.closingCta?.ctaLink || "/contact"
    },
    headerBackgroundImageUrl: servicesContent?.headerBackgroundImageUrl || "",
    headerBackgroundVideoUrl: servicesContent?.headerBackgroundVideoUrl || "",
    supportedBrands: Array.isArray(servicesContent?.supportedBrands) ? servicesContent.supportedBrands : (Array.isArray(servicesContent?.supportedBrandsSection?.brands) ? servicesContent.supportedBrandsSection.brands : []),
    supportedBrandsSection: {
      title: servicesContent?.supportedBrandsSection?.title || "Trusted Brands We Service",
      backgroundImageUrl: servicesContent?.supportedBrandsSection?.backgroundImageUrl || ""
    }
  };

  const {
    header,
    serviceItems,
    serviceItemsSection,
    serviceItemsImageSection,
    supportedBrands,
    supportedBrandsSection,
    closingCta,
    headerBackgroundImageUrl,
    headerBackgroundVideoUrl
  } = adaptedServicesContent;

  useEffect(() => {
    console.log("🔍 ServicesPage: Original servicesContent:", JSON.stringify(servicesContent, null, 2));
    console.log("🔍 ServicesPage: Adapted servicesContent:", JSON.stringify(adaptedServicesContent, null, 2));
    console.log("🔍 ServicesPage: serviceItems length:", serviceItems.length);
    console.log("🔍 ServicesPage: supportedBrands length:", supportedBrands.length);
    console.log("🔍 ServicesPage: header:", header);
    console.log("🔍 ServicesPage: reviewCount:", reviewCount);
  }, [servicesContent, reviewCount]);

  useEffect(() => {
    if (!adaptedServicesContent || !contactContent) return;

    const schema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "TV Repair Kathmandu",
      "image": `${window.location.origin}/logo.png`,
      "url": window.location.origin,
      "telephone": contactContent.contactInfo?.phones?.[0] || contactContent?.body?.match(/\d{10}/)?.[0] || "",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": contactContent.contactInfo?.address || "Kathmandu, Nepal",
        "addressLocality": "Kathmandu",
        "addressCountry": "NP"
      },
      "description": header.subtitle || header.title,
      ...(reviewCount > 0 && {
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": averageRating,
          "reviewCount": reviewCount
        }
      }),
      "serviceType": "TV Repair Service",
      "areaServed": "Kathmandu Valley",
      "priceRange": "$$"
    };

    const existingScript = document.getElementById("service-schema");
    if (existingScript) existingScript.remove();

    const script = document.createElement("script");
    script.id = "service-schema";
    script.type = "application/ld+json";
    script.innerHTML = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById("service-schema");
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [servicesContent, contactContent, averageRating, reviewCount]);

  if (isContentLoading || isDataLoading) {
    return (
      <div className="min-h-[calc(100vh-128px)] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const sortedServiceItems = [...(Array.isArray(serviceItems) ? serviceItems : [])].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
  const safeSupportedBrands = Array.isArray(supportedBrands) ? supportedBrands : [];

  const headerStyle: React.CSSProperties =
    !headerBackgroundVideoUrl && headerBackgroundImageUrl
    ? { backgroundImage: `url(${headerBackgroundImageUrl})` }
    : {};

  const sectionBgStyle = (url?: string): React.CSSProperties => url ? { backgroundImage: `url(${url})` } : {};

  return (
    <ErrorBoundary>
      <div className="bg-gray-50">
        <div
          className="w-full px-0.5 py-0.5 bg-cover bg-center relative text-white overflow-hidden min-h-[300px] flex flex-col justify-center items-center rounded-lg shadow-lg"
          style={!headerBackgroundVideoUrl && !headerBackgroundImageUrl ? { backgroundColor: "#2c3e50" } : headerStyle}
          role="banner"
          aria-label={header.title}
        >
          {headerBackgroundVideoUrl && (
            <video
              className="absolute top-0 left-0 w-full h-full object-cover z-0 rounded-lg"
              src={headerBackgroundVideoUrl}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 z-10 rounded-lg"></div>
          <div className="relative z-20 max-w-[98%] mx-auto px-0.5 text-center w-full h-full">
            {sortedServiceItems.length > 0 ? (
              <ServiceHeaderSlider items={sortedServiceItems} />
            ) : (
              <>
                <h1 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold tracking-tight mt-0.5 mb-0.5">
                  {header.title}
                </h1>
                {header.subtitle && (
                  <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] mt-0.5 mb-0.5 text-gray-200 max-w-3xl mx-auto">
                    {header.subtitle}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {reviewCount > 0 && (
          <div className="max-w-[98%] mx-auto text-center mt-0.5 mb-0.5 relative z-20">
            <div className="inline-block bg-white px-0.5 py-0.5 rounded-lg shadow-lg border">
              <div className="flex items-center">
                <StarRating rating={parseFloat(averageRating)} readOnly />
                <p className="ml-2 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">
                  <strong>{averageRating}</strong> out of 5 based on <strong>{reviewCount}</strong> review{reviewCount !== 1 ? "s" : ""}.
                </p>
              </div>
            </div>
          </div>
        )}

        {sortedServiceItems.length > 0 && (
          <section
            className={`my-7 px-0.5 py-0.5 rounded-lg shadow-lg section-with-custom-bg ${serviceItemsSection.backgroundImageUrl ? "" : "bg-white"}`}
            style={sectionBgStyle(serviceItemsSection.backgroundImageUrl)}
          >
            {serviceItemsSection.backgroundImageUrl && <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 rounded-lg z-0"></div>}
            <div className="relative z-10 px-0.5">
              <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-center mt-0.5 mb-0.5 tracking-tight">
                {serviceItemsSection.title || "Our Detailed Services"}
              </h2>
              <div className="grid lg:grid-cols-3 gap-2 xs:gap-3 sm:gap-4">
                <div className="lg:col-span-2 grid md:grid-cols-2 gap-2 xs:gap-3 sm:gap-4">
                  {sortedServiceItems.map(item => (
                    <div key={item.id} className={`flex flex-col rounded-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${serviceItemsSection.backgroundImageUrl ? "bg-white/10 backdrop-blur-sm" : "bg-gray-50 border border-gray-100"}`}>
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover" onError={(e) => console.error(`Failed to load image for ${item.title}:`, e)} />
                      )}
                      <div className="p-3 xs:p-4 flex flex-col flex-grow">
                        <div className="flex items-center mb-1">
                          <span className={`mr-2 p-2 rounded-full inline-flex items-center justify-center w-10 h-10 ${serviceItemsSection.backgroundImageUrl ? "bg-white/20" : "bg-blue-100"}`}>
                            <ServiceIconMap iconIdentifier={item.iconIdentifier} className={`h-6 w-6 ${serviceItemsSection.backgroundImageUrl ? "text-white" : "text-blue-600"}`} />
                          </span>
                          <h3 className="text-sm xs:text-[clamp(0.875rem,2.5vw,1rem)] sm:text-[clamp(1rem,2vw,1.125rem)] font-semibold mt-0.5 mb-0.5">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed mt-0.5 mb-0.5 text-gray-600 flex-grow">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {serviceItemsImageSection && (
                  <div className="lg:col-span-1 sticky top-[var(--navbar-height,112px)]">
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden border">
                      {serviceItemsImageSection.imageUrl && (
                        <img src={serviceItemsImageSection.imageUrl} alt={serviceItemsImageSection.title} className="w-full h-60 object-cover" onError={(e) => console.error(`Failed to load serviceItemsImageSection image:`, e)} />
                      )}
                      <div className="p-3 xs:p-4">
                        <h3 className="text-sm xs:text-[clamp(0.875rem,2.5vw,1rem)] sm:text-[clamp(1rem,2vw,1.125rem)] font-semibold mt-0.5 mb-0.5 text-gray-800">
                          {serviceItemsImageSection.title}
                        </h3>
                        <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] mt-0.5 mb-0.5 text-gray-600">
                          {serviceItemsImageSection.description}
                        </p>
                        {serviceItemsImageSection.ctaText && serviceItemsImageSection.ctaLink && (
                          <Link to={serviceItemsImageSection.ctaLink} className="mt-0.5 inline-block text-blue-600 hover:text-blue-800 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-semibold transition-colors">
                            {serviceItemsImageSection.ctaText} &rarr;
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="my-12 rounded-3xl border border-blue-100 bg-white p-6 shadow-xl shadow-blue-100/50 sm:p-8" aria-labelledby="local-service-pages-heading">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-black uppercase tracking-[0.24em] text-blue-700">
              Local TV Repair Guides
            </span>
            <h2 id="local-service-pages-heading" className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              TV repair services by need, brand and location
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              Choose a focused guide for LED, Smart TV, Samsung, LG, Sony, Android TV, screen repair, installation, home service and electronics repair in Kathmandu Valley.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_LANDING_PAGES.map((page) => (
              <Link
                key={page.slug}
                to={`/services/${page.slug}`}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {page.shortTitle}
              </Link>
            ))}
          </div>
        </section>

        {safeSupportedBrands.length > 0 && (
          <section
            className={`relative my-12 overflow-hidden bg-cover bg-center px-4 py-16 sm:my-16 sm:px-6 sm:py-20 lg:px-8 ${supportedBrandsSection?.backgroundImageUrl ? "" : "bg-gradient-to-b from-slate-50 to-white"}`}
            style={sectionBgStyle(supportedBrandsSection?.backgroundImageUrl)}
            aria-labelledby="supported-brands-heading"
          >
            {supportedBrandsSection?.backgroundImageUrl && <div className="absolute inset-0 bg-white/90 backdrop-blur-[1px] z-0"></div>}
            <div className="relative z-10 mx-auto max-w-7xl rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/70 sm:p-8 lg:p-10">
              <div className="mx-auto mb-10 max-w-3xl text-center">
                <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-4 py-1.5 text-xs font-black uppercase tracking-[0.24em] text-cyan-700">
                  Brand Support
                </span>
                <h2 id="supported-brands-heading" className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                  {supportedBrandsSection?.title || "Trusted Brands We Service"}
                </h2>
                <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                  We repair and service all major TV brands with clear diagnostics, genuine parts guidance, and experienced technicians.
                </p>
              </div>
              <BrandLogoSlider brands={safeSupportedBrands} />
            </div>
          </section>
        )}

        <section
          className={`text-center my-7 px-0.5 py-0.5 rounded-lg shadow-2xl section-with-custom-bg ${closingCta.backgroundImageUrl ? "text-white" : "bg-blue-700 text-white"}`}
          style={sectionBgStyle(closingCta.backgroundImageUrl)}
        >
          {closingCta.backgroundImageUrl && <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 rounded-lg z-0"></div>}
          <div className="relative z-10 px-0.5">
            <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">
              {closingCta.title}
            </h2>
            <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] mt-0.5 mb-0.5 text-gray-200 max-w-2xl mx-auto">
              {closingCta.description}
            </p>
            {closingCta.ctaLink && (
              <Link
                to={closingCta.ctaLink}
                className="mt-0.5 inline-block bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-1.5 px-3 xs:py-2 xs:px-4 rounded-lg text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] shadow-xl transition duration-300 transform hover:scale-105"
              >
                {closingCta.ctaText}
              </Link>
            )}
          </div>
        </section>
      </div>
    </ErrorBoundary>
  );
};

export default ServicesPage;
