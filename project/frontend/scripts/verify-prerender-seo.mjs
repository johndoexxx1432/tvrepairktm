import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const distDir = resolve(root, "dist");

const requiredRoutes = [
  "/",
  "/about",
  "/contact",
  "/services",
  "/faq",
  "/services/led-tv-repair-kathmandu",
  "/services/smart-tv-repair-kathmandu",
  "/services/samsung-tv-repair-kathmandu",
  "/services/lg-tv-repair-kathmandu",
  "/services/sony-tv-repair-kathmandu",
  "/services/android-tv-repair-kathmandu",
  "/services/tv-screen-repair-kathmandu",
  "/services/tv-installation-kathmandu",
  "/services/home-tv-repair-kathmandu",
  "/services/electronics-repair-kathmandu",
];

const privateRoutes = ["/admin", "/login", "/profile", "/settings", "/notifications"];

const fileForRoute = (route) =>
  route === "/" ? resolve(distDir, "index.html") : resolve(distDir, route.replace(/^\//, ""), "index.html");

const checks = [
  ["title", /<title>[^<]+<\/title>/i],
  ["meta description", /<meta\s+name=["']description["'][^>]+content=["'][^"']+["'][^>]*>/i],
  ["canonical", /<link\s+rel=["']canonical["'][^>]+href=["'][^"']+["'][^>]*>/i],
  ["Open Graph", /<meta\s+property=["']og:title["'][^>]+content=["'][^"']+["'][^>]*>/i],
  ["Twitter", /<meta\s+name=["']twitter:card["'][^>]+content=["'][^"']+["'][^>]*>/i],
  ["structured data", /<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i],
];

const failures = [];

for (const route of requiredRoutes) {
  const file = fileForRoute(route);
  if (!existsSync(file)) {
    failures.push(`${route}: missing ${file}`);
    continue;
  }

  const html = readFileSync(file, "utf8");
  for (const [label, pattern] of checks) {
    if (!pattern.test(html)) failures.push(`${route}: missing ${label}`);
  }
}

for (const route of privateRoutes) {
  const file = fileForRoute(route);
  if (existsSync(file)) failures.push(`${route}: private route was prerendered`);
}

if (failures.length) {
  console.error("Prerender SEO verification failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Verified prerender SEO HTML for ${requiredRoutes.length} routes. Private routes were not prerendered.`);
