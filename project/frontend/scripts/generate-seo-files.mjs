import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { baseRouteMeta, businessInfo, defaultOgImage, noindexPrefixes, serviceLandingPages } from "./seo-data.mjs";

const root = resolve(import.meta.dirname, "..");
const publicDir = resolve(root, "public");
mkdirSync(publicDir, { recursive: true });

const readEnvValue = (key) => {
  for (const file of [".env.production", ".env"]) {
    const path = resolve(root, file);
    if (!existsSync(path)) continue;
    const match = readFileSync(path, "utf8").match(new RegExp(`^${key}=(.*)$`, "m"));
    if (match) return match[1].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return undefined;
};

const trimUrl = (value) => String(value || "").trim().replace(/\/+$/, "");
const siteUrl = trimUrl(process.env.VITE_SITE_URL || process.env.SITE_URL || readEnvValue("VITE_SITE_URL") || "https://example.com");
const apiBaseUrl = trimUrl(process.env.SITEMAP_API_URL || process.env.VITE_API_BASE_URL || process.env.API_BASE_URL || readEnvValue("VITE_API_BASE_URL") || "");
const today = new Date().toISOString().slice(0, 10);

const escapeXml = (value) => String(value).replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[char]));
const normalizePath = (path) => `/${String(path || "/").replace(/^\/+/, "")}`.replace(/\/$/, "") || "/";
const isNoindexPath = (path) => noindexPrefixes.some((prefix) => path === prefix || path.startsWith(prefix));
const safeDate = (value) => {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.valueOf()) ? today : date.toISOString().slice(0, 10);
};

const staticRoutes = Object.entries(baseRouteMeta)
  .filter(([path, meta]) => !meta.robots?.includes("noindex") && !isNoindexPath(path))
  .map(([path, meta]) => ({ path, priority: meta.priority || "0.5", changefreq: meta.changefreq || "monthly", lastmod: today }));

const fetchJson = async (endpoint) => {
  if (!apiBaseUrl) return [];
  try {
    const response = await fetch(`${apiBaseUrl}${endpoint}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn(`[seo] Skipping ${endpoint}: ${error.message}`);
    return [];
  }
};

const slugify = (value) => String(value || "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

const blogPosts = (await fetchJson("/api/blog/posts"))
  .filter((post) => !post.status || post.status === "Published")
  .map((post) => ({
    path: `/blog/${encodeURIComponent(post.id || slugify(post.title))}`,
    priority: "0.65",
    changefreq: "monthly",
    lastmod: safeDate(post.updatedAt || post.createdAt),
  }));

const products = (await fetchJson("/api/products"))
  .filter((product) => product?.id)
  .map((product) => ({
    path: `/products/${encodeURIComponent(product.id)}`,
    priority: "0.45",
    changefreq: "weekly",
    lastmod: safeDate(product.updatedAt || product.createdAt),
  }));

const routesByPath = new Map();
for (const route of [...staticRoutes, ...blogPosts, ...products]) {
  const path = normalizePath(route.path);
  if (!isNoindexPath(path)) routesByPath.set(path, { ...route, path });
}
const routes = [...routesByPath.values()].sort((a, b) => a.path.localeCompare(b.path));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    ({ path, priority, changefreq, lastmod }) => `  <url>
    <loc>${escapeXml(`${siteUrl}${path === "/" ? "/" : path}`)}</loc>
    <lastmod>${escapeXml(lastmod || today)}</lastmod>
    <changefreq>${escapeXml(changefreq || "monthly")}</changefreq>
    <priority>${escapeXml(priority || "0.5")}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /register
Disallow: /profile
Disallow: /settings
Disallow: /change-password
Disallow: /notifications
Disallow: /reset-password
Disallow: /forgot-password
Disallow: /track/
Disallow: /records

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(resolve(publicDir, "sitemap.xml"), sitemap);
writeFileSync(resolve(publicDir, "robots.txt"), robots);
writeFileSync(resolve(publicDir, "seo-routes.json"), JSON.stringify({ siteUrl, defaultOgImage, businessInfo, serviceLandingPages, routes }, null, 2));
console.log(`Generated sitemap.xml, robots.txt and seo-routes.json for ${siteUrl} (${routes.length} URLs)`);
