import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.resolve(process.cwd(), "data/thumbs");
const MAX_IMAGE_BYTES = 500 * 1024;
const CACHE_MAX_AGE = 60 * 60 * 24 * 30;

const ALLOWED_HOST_SUFFIXES = [
  "fbcdn.net",
  "facebook.com",
  "scontent.xx.fbcdn.net",
  "tiktokcdn.com",
  "tiktokcdn-eu.com",
  "tiktokcdn-us.com",
  "byteoversea.com",
];

const isAllowedHost = (host: string) =>
  ALLOWED_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));

const filenameFor = (src: string, contentType?: string) => {
  const hash = crypto.createHash("sha1").update(src).digest("hex");
  const ext = contentType?.includes("png") ? "png" : contentType?.includes("webp") ? "webp" : "jpg";
  return `${hash}.${ext}`;
};

export const resolveThumbnailPath = async (src: string): Promise<string | null> => {
  let parsed: URL;
  try {
    parsed = new URL(src);
  } catch {
    return null;
  }

  if (!["https:"].includes(parsed.protocol) || !isAllowedHost(parsed.hostname)) {
    return null;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });

  const prefixedHash = crypto.createHash("sha1").update(src).digest("hex");
  const existing = await fs.readdir(DATA_DIR);
  const cachedName = existing.find((name) => name.startsWith(prefixedHash));
  if (cachedName) {
    return path.join(DATA_DIR, cachedName);
  }

  const response = await fetch(parsed.toString());
  if (!response.ok || !response.body) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "image/jpeg";
  if (!contentType.startsWith("image/")) {
    return null;
  }

  const contentLength = Number(response.headers.get("content-length") || 0);
  if (contentLength && contentLength > MAX_IMAGE_BYTES) {
    return null;
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
    return null;
  }

  const filename = filenameFor(src, contentType);
  const outputPath = path.join(DATA_DIR, filename);
  await fs.writeFile(outputPath, Buffer.from(arrayBuffer));
  return outputPath;
};

export const getThumbnailCacheHeaders = () => ({
  "Cache-Control": `public, max-age=${CACHE_MAX_AGE}, immutable`,
});
