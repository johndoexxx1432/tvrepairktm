import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  BUSINESS_INFO,
  DEFAULT_OG_IMAGE,
  SERVICE_LANDING_PAGES,
  getAssetUrl,
  getCanonicalUrl,
  NOINDEX_PATH_PREFIXES,
  SITE_BRAND,
} from "@/config/site";

type JsonLd = Record<string, unknown> | Record<string, unknown>[];

export type SEOProps = {
  title?: string;
  description?: string;
  keywords?: string[] | string;
  canonicalPath?: string;
  image?: string;
  type?: "website" | "article";
  robots?: string;
  structuredData?: JsonLd;
  publishedTime?: string;
  modifiedTime?: string;
};

const setOrCreateMeta = (selector: string, attrs: Record<string, string>) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("data-seo-managed", "true");
    document.head.appendChild(element);
  }
  Object.entries(attrs).forEach(([key, value]) =>
    element?.setAttribute(key, value),
  );
};

const setOrCreateLink = (rel: string, href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(
    `link[rel="${rel}"][data-seo-managed="true"], link[rel="${rel}"]`,
  );
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    element.setAttribute("data-seo-managed", "true");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
};

const upsertJsonLd = (id: string, data: JsonLd) => {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    script.setAttribute("data-seo-managed", "true");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
};

const normalizeKeywords = (keywords?: string[] | string) =>
  Array.isArray(keywords) ? keywords.join(", ") : keywords || "";

export const SEO = ({
  title = `${SITE_BRAND} | TV Repair Kathmandu Valley`,
  description = BUSINESS_INFO.description,
  keywords = [
    "TV repair Kathmandu",
    "TV repair near me",
    "electronics repair Kathmandu",
    "TV service center Kathmandu",
  ],
  canonicalPath,
  image = DEFAULT_OG_IMAGE,
  type = "website",
  robots = "index,follow,max-image-preview:large",
  structuredData,
  publishedTime,
  modifiedTime,
}: SEOProps) => {
  const location = useLocation();
  const canonical = getCanonicalUrl(canonicalPath || location.pathname);
  const absoluteImage = getAssetUrl(image);
  const keywordContent = normalizeKeywords(keywords);

  useEffect(() => {
    document.title = title;
    setOrCreateMeta('meta[name="description"]', {
      name: "description",
      content: description,
    });
    if (keywordContent)
      setOrCreateMeta('meta[name="keywords"]', {
        name: "keywords",
        content: keywordContent,
      });
    setOrCreateMeta('meta[name="robots"]', { name: "robots", content: robots });

    setOrCreateLink("canonical", canonical);

    setOrCreateMeta('meta[property="og:title"]', {
      property: "og:title",
      content: title,
    });
    setOrCreateMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    setOrCreateMeta('meta[property="og:type"]', {
      property: "og:type",
      content: type,
    });
    setOrCreateMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonical,
    });
    setOrCreateMeta('meta[property="og:image"]', {
      property: "og:image",
      content: absoluteImage,
    });
    setOrCreateMeta('meta[property="og:image:width"]', {
      property: "og:image:width",
      content: "1200",
    });
    setOrCreateMeta('meta[property="og:image:height"]', {
      property: "og:image:height",
      content: "630",
    });
    setOrCreateMeta('meta[property="og:image:alt"]', {
      property: "og:image:alt",
      content: `${SITE_BRAND} television repair service in Kathmandu Valley`,
    });
    if (publishedTime)
      setOrCreateMeta('meta[property="article:published_time"]', {
        property: "article:published_time",
        content: publishedTime,
      });
    if (modifiedTime)
      setOrCreateMeta('meta[property="article:modified_time"]', {
        property: "article:modified_time",
        content: modifiedTime,
      });
    setOrCreateMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: SITE_BRAND,
    });
    setOrCreateMeta('meta[property="og:locale"]', {
      property: "og:locale",
      content: "en_NP",
    });

    setOrCreateMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    setOrCreateMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: title,
    });
    setOrCreateMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description,
    });
    setOrCreateMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: absoluteImage,
    });

    if (structuredData) upsertJsonLd("page-jsonld", structuredData);
    else document.getElementById("page-jsonld")?.remove();
  }, [
    absoluteImage,
    canonical,
    description,
    keywordContent,
    modifiedTime,
    publishedTime,
    robots,
    structuredData,
    title,
    type,
  ]);

  return null;
};

export const createLocalBusinessJsonLd = (
  overrides: Record<string, unknown> = {},
) => ({
  "@context": "https://schema.org",
  "@type": BUSINESS_INFO.legalType,
  name: BUSINESS_INFO.name,
  description: BUSINESS_INFO.description,
  url: getCanonicalUrl("/"),
  image: getAssetUrl(DEFAULT_OG_IMAGE),
  logo: getAssetUrl(DEFAULT_OG_IMAGE),
  telephone: BUSINESS_INFO.phone,
  email: BUSINESS_INFO.email,
  priceRange: BUSINESS_INFO.priceRange,
  openingHours: BUSINESS_INFO.openingHours,
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS_INFO.address,
    addressLocality: BUSINESS_INFO.locality,
    addressRegion: BUSINESS_INFO.region,
    postalCode: BUSINESS_INFO.postalCode,
    addressCountry: BUSINESS_INFO.country,
  },
  areaServed: BUSINESS_INFO.serviceAreas.map((name) => ({
    "@type": "City",
    name,
  })),
  makesOffer: [
    "LED TV repair",
    "Smart TV repair",
    "LCD TV repair",
    "OLED TV repair",
    "Android TV repair",
    "TV screen replacement",
    "TV motherboard repair",
    "TV wall mount setup",
    "Electronics repair",
  ].map((name) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
  })),
  sameAs: BUSINESS_INFO.sameAs,
  ...(BUSINESS_INFO.latitude && BUSINESS_INFO.longitude
    ? {
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS_INFO.latitude,
          longitude: BUSINESS_INFO.longitude,
        },
      }
    : {}),
  ...overrides,
});

export const createRepairServiceJsonLd = (
  name: string,
  description: string,
  path = "/services",
) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  serviceType: name,
  description,
  url: getCanonicalUrl(path),
  provider: {
    "@type": "LocalBusiness",
    name: BUSINESS_INFO.name,
    url: getCanonicalUrl("/"),
    telephone: BUSINESS_INFO.phone,
  },
  areaServed: { "@type": "Place", name: "Kathmandu Valley" },
});

export const createArticleJsonLd = ({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  publishedTime,
  modifiedTime,
  author = SITE_BRAND,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: title,
  description,
  image: getAssetUrl(image),
  datePublished: publishedTime,
  dateModified: modifiedTime || publishedTime,
  author: { "@type": "Organization", name: author },
  publisher: {
    "@type": "Organization",
    name: SITE_BRAND,
    logo: { "@type": "ImageObject", url: getAssetUrl(DEFAULT_OG_IMAGE) },
  },
  mainEntityOfPage: getCanonicalUrl(path),
});

export const createFAQJsonLd = (
  faqs: Array<{ question: string; answer: string }>,
) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});

export const createBreadcrumbJsonLd = (
  items: Array<{ name: string; path: string }>,
) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: getCanonicalUrl(item.path),
  })),
});

const routeMeta: Record<string, SEOProps> = {
  "/": {
    title: "TV Repair Kathmandu | TV & Electronics Repair in Kathmandu Valley",
    description:
      "Trusted TV repair in Kathmandu for LED, Smart, LCD, OLED and Android TVs. Home service, display, motherboard, power, sound and installation support across Kathmandu Valley.",
    keywords: [
      "TV repair Kathmandu",
      "TV repair near me",
      "LED TV repair Kathmandu",
      "smart TV repair Kathmandu",
      "electronics repair Kathmandu",
    ],
    structuredData: createLocalBusinessJsonLd(),
  },
  "/services": {
    title:
      "TV Repair Services Kathmandu | LED, Smart TV, Display & Installation",
    description:
      "Explore TV Repair Kathmandu services for LED, Smart, LCD, OLED, Android TV, display, panel, motherboard, power, sound and installation needs.",
    keywords: [
      "TV service center Kathmandu",
      "TV repair New Road",
      "TV repair Asan",
      "TV motherboard repair",
      "TV installation service",
    ],
  },
  "/repair": {
    title: "Request TV Repair in Kathmandu | Home Service Available",
    description:
      "Request TV repair in Kathmandu Valley for TV display problems, no power, sound issues, motherboard faults, setup and installation support.",
    keywords: [
      "home TV repair Kathmandu",
      "TV technician Kathmandu",
      "affordable TV repair Kathmandu",
    ],
    robots: "noindex,follow",
  },
  "/track": {
    title: "Track TV Repair Status | TV Repair Kathmandu",
    description:
      "Track your repair request status with TV Repair Kathmandu using your repair details or ticket information.",
    keywords: [
      "track TV repair Kathmandu",
      "TV repair status",
      "TV service center Kathmandu",
    ],
    robots: "noindex,nofollow",
  },
  "/about": {
    title: "About TV Repair Kathmandu | Local Electronics Repair Team",
    description:
      "Learn about TV Repair Kathmandu, a local electronics and TV repair service center focused on Kathmandu, Asan, New Road and Kathmandu Valley.",
    keywords: [
      "best TV repair center in Kathmandu",
      "experienced TV technician in Kathmandu",
      "electronics repair Kathmandu",
    ],
  },
  "/contact": {
    title: "Contact TV Repair Kathmandu | Asan, New Road & Kathmandu Valley",
    description:
      "Contact TV Repair Kathmandu for TV repair in Asan, New Road and across Kathmandu Valley. Ask about home service, diagnosis and repair timing.",
    keywords: [
      "TV repair New Road",
      "TV repair Asan",
      "TV repairing center near me",
      "TV mechanic Kathmandu",
    ],
  },
  "/faq": {
    title: "TV Repair FAQs Kathmandu | Cost, Warranty, Brands & Home Service",
    description:
      "Answers about TV repair cost, home service areas, repair duration, warranty, supported brands and common TV problems in Kathmandu.",
    keywords: [
      "TV repair cost Kathmandu",
      "TV repair warranty",
      "brands supported TV repair Kathmandu",
    ],
  },
  "/blog": {
    title: "TV Repair Blog Kathmandu | Maintenance, Problems & Smart TV Tips",
    description:
      "Read TV repair tips for Kathmandu customers, including black screen, no power, smart TV internet issues and power fluctuation protection in Nepal.",
    keywords: [
      "TV maintenance tips",
      "TV not turning on solutions",
      "Smart TV internet problems",
      "power fluctuation in Nepal",
    ],
  },
};

export const RouteSEO = () => {
  const location = useLocation();
  const path = location.pathname;
  const noindex = NOINDEX_PATH_PREFIXES.some((prefix) =>
    path.startsWith(prefix),
  );
  const servicePage = path.startsWith("/services/")
    ? SERVICE_LANDING_PAGES.find((page) => `/services/${page.slug}` === path)
    : undefined;
  const meta = servicePage
    ? {
        title: servicePage.metaTitle,
        description: servicePage.metaDescription,
        keywords: servicePage.keywords,
        structuredData: [
          createLocalBusinessJsonLd(),
          createRepairServiceJsonLd(
            servicePage.title,
            servicePage.metaDescription,
            path,
          ),
          createFAQJsonLd(servicePage.faqs),
          createBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: servicePage.shortTitle, path },
          ]),
        ],
      }
    : routeMeta[path] || {};

  return (
    <SEO
      {...meta}
      canonicalPath={path}
      robots={
        noindex
          ? "noindex,nofollow"
          : meta.robots || "index,follow,max-image-preview:large"
      }
    />
  );
};
