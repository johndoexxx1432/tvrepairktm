import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const publicDir = resolve(root, "public");

const readEnvValue = (key) => {
  for (const file of [".env.production", ".env"]) {
    const path = resolve(root, file);
    if (!existsSync(path)) continue;
    const match = readFileSync(path, "utf8").match(new RegExp(`^${key}=(.*)$`, "m"));
    if (match) return match[1].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return undefined;
};

const trimUrl = (value) => String(value || "").trim().replace(/\/+$/, "");
const siteUrl = trimUrl(process.env.VITE_SITE_URL || process.env.SITE_URL || readEnvValue("VITE_SITE_URL") || "https://example.com");

const serviceSlugs = [
  "led-tv-repair-kathmandu",
  "smart-tv-repair-kathmandu",
  "samsung-tv-repair-kathmandu",
  "lg-tv-repair-kathmandu",
  "sony-tv-repair-kathmandu",
  "android-tv-repair-kathmandu",
  "tv-screen-repair-kathmandu",
  "tv-installation-kathmandu",
  "home-tv-repair-service-kathmandu",
  "electronics-repair-kathmandu",
];

const routes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/services", priority: "0.9", changefreq: "weekly" },
  ...serviceSlugs.map((slug) => ({ path: `/services/${slug}`, priority: "0.85", changefreq: "monthly" })),
  { path: "/repair", priority: "0.85", changefreq: "weekly" },
  { path: "/track", priority: "0.5", changefreq: "monthly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  { path: "/why-choose-us", priority: "0.65", changefreq: "monthly" },
  { path: "/contact", priority: "0.85", changefreq: "monthly" },
  { path: "/faq", priority: "0.75", changefreq: "monthly" },
  { path: "/blog", priority: "0.75", changefreq: "weekly" },
  { path: "/tips", priority: "0.65", changefreq: "monthly" },
  { path: "/works", priority: "0.65", changefreq: "weekly" },
  { path: "/records", priority: "0.4", changefreq: "monthly" },
  { path: "/products", priority: "0.55", changefreq: "weekly" },
  { path: "/warranty", priority: "0.55", changefreq: "monthly" },
  { path: "/privacy-policy", priority: "0.25", changefreq: "yearly" },
  { path: "/terms-of-use", priority: "0.25", changefreq: "yearly" },
  { path: "/careers", priority: "0.35", changefreq: "monthly" },
];

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    ({ path, priority, changefreq }) => `  <url>
    <loc>${siteUrl}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /profile
Disallow: /settings
Disallow: /change-password
Disallow: /notifications
Disallow: /reset-password
Disallow: /forgot-password

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(resolve(publicDir, "sitemap.xml"), sitemap);
writeFileSync(resolve(publicDir, "robots.txt"), robots);
console.log(`Generated sitemap.xml and robots.txt for ${siteUrl}`);
