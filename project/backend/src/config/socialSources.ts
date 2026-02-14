const parseTikTokUrls = (value?: string): string[] => {
  if (!value) return [];
  return value
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
};

export const socialSources = {
  facebookPageId: process.env.FACEBOOK_PAGE_ID || "",
  facebookPageAccessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN || "",
  socialCacheTtlMinutes: Number(process.env.SOCIAL_CACHE_TTL_MINUTES || 60),
  socialRefreshIntervalMinutes: Number(process.env.SOCIAL_REFRESH_INTERVAL_MINUTES || process.env.SOCIAL_CACHE_TTL_MINUTES || 60),
  facebookLimit: Number(process.env.FACEBOOK_FEED_LIMIT || 6),
  tiktokVideoUrls: parseTikTokUrls(process.env.TIKTOK_VIDEO_URLS),
};
