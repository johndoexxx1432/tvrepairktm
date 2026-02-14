import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import { socialSources } from "../config/socialSources.js";

export type SocialFeedItem = {
  platform: "facebook" | "tiktok";
  id: string;
  title: string;
  description?: string;
  url: string;
  thumbnailUrl?: string;
  date?: string;
};

type CachePayload = {
  updatedAt: string;
  items: SocialFeedItem[];
};

type FacebookPost = {
  id: string;
  message?: string;
  created_time?: string;
  permalink_url?: string;
  full_picture?: string;
};

type TikTokOEmbed = {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
};

const DATA_DIR = path.resolve(process.cwd(), "data");
const CACHE_FILE = path.join(DATA_DIR, "social-cache.json");
const MAX_DESCRIPTION_LENGTH = 140;

let memoryCache: CachePayload | null = null;
let refreshInFlight: Promise<void> | null = null;

const ensureDataDir = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
};

const toProxyThumb = (source?: string): string | undefined => {
  if (!source) return undefined;
  return `/api/social-media/thumb?src=${encodeURIComponent(source)}`;
};

const truncate = (value?: string): string | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (trimmed.length <= MAX_DESCRIPTION_LENGTH) return trimmed;
  return `${trimmed.slice(0, MAX_DESCRIPTION_LENGTH - 1)}…`;
};

const deriveTitle = (raw?: string, fallback = "Untitled update") => {
  if (!raw) return fallback;
  const firstLine = raw.split("\n").map((x) => x.trim()).find(Boolean);
  return firstLine ? truncate(firstLine) || fallback : fallback;
};

const cacheIsFresh = (updatedAt: string) => {
  const ttl = Math.max(5, socialSources.socialCacheTtlMinutes);
  const ageMs = Date.now() - new Date(updatedAt).getTime();
  return ageMs < ttl * 60_000;
};

const readFileCache = async (): Promise<CachePayload | null> => {
  try {
    const raw = await fs.readFile(CACHE_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CachePayload;
    if (!Array.isArray(parsed.items) || !parsed.updatedAt) return null;
    return parsed;
  } catch {
    return null;
  }
};

const saveCache = async (items: SocialFeedItem[]) => {
  const payload: CachePayload = { updatedAt: new Date().toISOString(), items };
  memoryCache = payload;
  await ensureDataDir();
  await fs.writeFile(CACHE_FILE, JSON.stringify(payload, null, 2), "utf-8");
};

const fetchFacebookPosts = async (): Promise<SocialFeedItem[]> => {
  const { facebookPageId, facebookPageAccessToken, facebookLimit } = socialSources;
  if (!facebookPageId || !facebookPageAccessToken) return [];

  const graphUrl = new URL(`https://graph.facebook.com/v21.0/${facebookPageId}/posts`);
  graphUrl.searchParams.set("fields", "id,message,created_time,permalink_url,full_picture");
  graphUrl.searchParams.set("limit", String(Math.max(1, facebookLimit)));
  graphUrl.searchParams.set("access_token", facebookPageAccessToken);

  const response = await fetch(graphUrl.toString());
  if (!response.ok) {
    throw new Error(`Facebook API failed with ${response.status}`);
  }

  const payload = (await response.json()) as { data?: FacebookPost[] };
  return (payload.data || []).map((post) => {
    const description = truncate(post.message);
    return {
      platform: "facebook" as const,
      id: post.id,
      title: deriveTitle(post.message, "Facebook update"),
      description,
      url: post.permalink_url || `https://www.facebook.com/${post.id}`,
      thumbnailUrl: toProxyThumb(post.full_picture),
      date: post.created_time,
    };
  });
};

const fetchTikTokItems = async (): Promise<SocialFeedItem[]> => {
  if (!socialSources.tiktokVideoUrls.length) return [];

  const settled = await Promise.allSettled(
    socialSources.tiktokVideoUrls.map(async (videoUrl) => {
      const oembedUrl = new URL("https://www.tiktok.com/oembed");
      oembedUrl.searchParams.set("url", videoUrl);
      const response = await fetch(oembedUrl.toString());
      if (!response.ok) {
        throw new Error(`TikTok oEmbed failed with ${response.status}`);
      }
      const payload = (await response.json()) as TikTokOEmbed;
      const hash = crypto.createHash("sha1").update(videoUrl).digest("hex").slice(0, 16);
      return {
        platform: "tiktok" as const,
        id: hash,
        title: payload.title || "TikTok video",
        description: payload.author_name ? `By ${payload.author_name}` : undefined,
        url: videoUrl,
        thumbnailUrl: toProxyThumb(payload.thumbnail_url),
      };
    })
  );

  return settled
    .flatMap((entry) => (entry.status === "fulfilled" ? [entry.value as SocialFeedItem] : []));
};

const fetchLatestFeed = async (): Promise<SocialFeedItem[]> => {
  const [facebookItems, tiktokItems] = await Promise.all([fetchFacebookPosts(), fetchTikTokItems()]);
  const combined = [...facebookItems, ...tiktokItems];
  return combined.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
};

export const refreshSocialFeedCache = async () => {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const latest = await fetchLatestFeed();
      await saveCache(latest);
    } catch (error) {
      console.error("[social-feed] refresh failed, keeping existing cache", error);
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
};

export const getSocialFeed = async (): Promise<SocialFeedItem[]> => {
  if (memoryCache?.items) {
    if (!cacheIsFresh(memoryCache.updatedAt)) {
      void refreshSocialFeedCache();
    }
    return memoryCache.items;
  }

  const diskCache = await readFileCache();
  if (diskCache) {
    memoryCache = diskCache;
    if (!cacheIsFresh(diskCache.updatedAt)) {
      void refreshSocialFeedCache();
    }
    return diskCache.items;
  }

  void refreshSocialFeedCache();
  return [];
};

export const startSocialFeedRefreshJob = () => {
  const intervalMs = Math.max(30, socialSources.socialRefreshIntervalMinutes) * 60_000;
  void refreshSocialFeedCache();
  setInterval(() => {
    void refreshSocialFeedCache();
  }, intervalMs);
};
