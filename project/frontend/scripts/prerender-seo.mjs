import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { baseRouteMeta, businessInfo, defaultOgImage, siteBrand } from "./seo-data.mjs";

const root = resolve(import.meta.dirname, "..");
const distDir = resolve(root, "dist");
const indexPath = resolve(distDir, "index.html");
const routesJsonPath = resolve(distDir, "seo-routes.json");

if (!existsSync(indexPath)) {
  throw new Error("dist/index.html not found. Run vite build before prerender-seo.");
}

const indexHtml = readFileSync(indexPath, "utf8");
const seoRoutes = existsSync(routesJsonPath) ? JSON.parse(readFileSync(routesJsonPath, "utf8")) : { siteUrl: "https://example.com", routes: [] };
const siteUrl = String(seoRoutes.siteUrl || "https://example.com").replace(/\/+$/, "");

const escapeHtml = (value) => String(value ?? "").replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&#39;", '"': "&quot;" }[char]));
const absoluteUrl = (path) => /^https?:\/\//i.test(path) ? path : `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
const canonicalFor = (path) => absoluteUrl(path === "/" ? "/" : path.replace(/\/$/, ""));

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ElectronicsStore", "RepairService"],
  name: businessInfo.name,
  description: businessInfo.description,
  url: canonicalFor("/"),
  image: absoluteUrl(defaultOgImage),
  logo: absoluteUrl(defaultOgImage),
  telephone: businessInfo.phone,
  email: businessInfo.email,
  priceRange: businessInfo.priceRange,
  openingHours: businessInfo.openingHours,
  address: {
    "@type": "PostalAddress",
    streetAddress: businessInfo.address,
    addressLocality: businessInfo.locality,
    addressRegion: businessInfo.region,
    postalCode: businessInfo.postalCode,
    addressCountry: businessInfo.country,
  },
  areaServed: businessInfo.serviceAreas.map((name) => ({ "@type": "City", name })),
};

const breadcrumbJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: canonicalFor(item.path) })),
});

const faqJsonLd = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
});

const routeMeta = (path) => baseRouteMeta[path] || {
  title: `${siteBrand} | TV Repair Kathmandu Valley`,
  description: businessInfo.description,
  keywords: ["TV repair Kathmandu", "electronics repair Kathmandu"],
};

const metaTagsFor = (path) => {
  const meta = routeMeta(path);
  const title = meta.title;
  const description = meta.description;
  const canonical = canonicalFor(path);
  const image = absoluteUrl(meta.image || defaultOgImage);
  const robots = meta.robots || "index,follow,max-image-preview:large";
  const keywords = Array.isArray(meta.keywords) ? meta.keywords.join(", ") : meta.keywords || "";
  const jsonLd = [localBusinessJsonLd];

  if (meta.service) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "Service",
      name: meta.service.title,
      serviceType: meta.service.shortTitle,
      provider: { "@type": "LocalBusiness", name: businessInfo.name, url: canonicalFor("/") },
      areaServed: { "@type": "Place", name: "Kathmandu Valley" },
      description: meta.service.metaDescription,
      url: canonical,
    });
    jsonLd.push(faqJsonLd(meta.service.faqs));
    jsonLd.push(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: meta.service.shortTitle, path }]));
  } else if (path === "/faq") {
    jsonLd.push(faqJsonLd([
      { question: "Do you provide TV repair home service in Kathmandu?", answer: "TV Repair Kathmandu provides home service across Kathmandu Valley when the issue is suitable for on-site diagnosis or repair." },
      { question: "Which TV types do you repair?", answer: "We support LED, Smart TV, LCD, OLED, Android TV and related electronics repair needs." },
    ]));
  } else if (path !== "/") {
    const label = title.split("|")[0].trim();
    jsonLd.push(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: label, path }]));
  }

  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" data-seo-managed="true" />
    ${keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" data-seo-managed="true" />` : ""}
    <meta name="robots" content="${escapeHtml(robots)}" data-seo-managed="true" />
    <link rel="canonical" href="${escapeHtml(canonical)}" data-seo-managed="true" />
    <meta property="og:site_name" content="${escapeHtml(siteBrand)}" data-seo-managed="true" />
    <meta property="og:locale" content="en_NP" data-seo-managed="true" />
    <meta property="og:type" content="website" data-seo-managed="true" />
    <meta property="og:title" content="${escapeHtml(title)}" data-seo-managed="true" />
    <meta property="og:description" content="${escapeHtml(description)}" data-seo-managed="true" />
    <meta property="og:url" content="${escapeHtml(canonical)}" data-seo-managed="true" />
    <meta property="og:image" content="${escapeHtml(image)}" data-seo-managed="true" />
    <meta name="twitter:card" content="summary_large_image" data-seo-managed="true" />
    <meta name="twitter:title" content="${escapeHtml(title)}" data-seo-managed="true" />
    <meta name="twitter:description" content="${escapeHtml(description)}" data-seo-managed="true" />
    <meta name="twitter:image" content="${escapeHtml(image)}" data-seo-managed="true" />
    <script id="page-jsonld" type="application/ld+json" data-seo-managed="true">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`;
};

const stripExistingSeo = (html) => html
  .replace(/\s*<title>[\s\S]*?<\/title>/i, "")
  .replace(/\s*<meta\s+(?:name|property)=["'](?:description|keywords|robots|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, "")
  .replace(/\s*<link\s+rel=["']canonical["'][^>]*>/gi, "")
  .replace(/\s*<script[^>]+type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi, "");

const prerenderShell = (path) => {
  const cleanHtml = stripExistingSeo(indexHtml);
  const html = cleanHtml.replace("</head>", `${metaTagsFor(path)}\n  </head>`);
  const outPath = path === "/" ? indexPath : resolve(distDir, path.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
};

const prerenderPaths = seoRoutes.routes
  .map((route) => route.path)
  .filter((path) => path === "/" || path === "/about" || path === "/contact" || path === "/services" || path === "/faq" || path === "/blog" || path.startsWith("/services/"))
  .sort();

for (const path of prerenderPaths) prerenderShell(path);
console.log(`Prerendered SEO HTML for ${prerenderPaths.length} public routes: ${prerenderPaths.join(", ")}`);
