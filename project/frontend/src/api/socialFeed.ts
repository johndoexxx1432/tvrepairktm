export type SocialItem = {
  platform: "facebook" | "tiktok";
  id: string;
  title: string;
  description?: string;
  url: string;
  thumbnailUrl?: string;
  date?: string;
};

const FEED_TTL_MS = 5 * 60_000;
let cache: { at: number; items: SocialItem[] } | null = null;

export const getCachedSocialFeed = (): SocialItem[] | null => {
  if (!cache) return null;
  return Date.now() - cache.at < FEED_TTL_MS ? cache.items : null;
};

export const fetchSocialFeed = async ({ force = false }: { force?: boolean } = {}): Promise<SocialItem[]> => {
  if (!force) {
    const cached = getCachedSocialFeed();
    if (cached) return cached;
  }

  const response = await fetch("/api/social-feed", {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`social-feed request failed (${response.status})`);
  }

  const payload = (await response.json()) as SocialItem[];
  cache = { at: Date.now(), items: Array.isArray(payload) ? payload : [] };
  return cache.items;
};
