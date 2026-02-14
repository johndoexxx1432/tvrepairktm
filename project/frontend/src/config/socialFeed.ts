export type SocialItem = {
  platform: "facebook" | "tiktok";
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
  date?: string;
};

export const socialFeed: SocialItem[] = [
  {
    platform: "facebook",
    title: "Panel backlight troubleshooting guide",
    url: "https://www.facebook.com/tvrepairktm/posts/101",
    description: "Quick checklist for dim-screen LED TV repairs and power board testing.",
    date: "2026-01-20",
  },
  {
    platform: "facebook",
    title: "Main board replacement in 60 seconds",
    url: "https://www.facebook.com/tvrepairktm/posts/102",
    description: "A short walkthrough of identifying faulty HDMI controller behavior.",
    date: "2026-01-14",
  },
  {
    platform: "facebook",
    title: "Before/after repair showcase",
    url: "https://www.facebook.com/tvrepairktm/posts/103",
    description: "Customer delivery highlights after pixel-line correction.",
    date: "2026-01-05",
  },
  {
    platform: "tiktok",
    title: "No-power TV quick diagnosis",
    url: "https://www.tiktok.com/@tvrepairktm/video/7480000000000000001",
    description: "Fast bench test flow for fuse, bridge rectifier, and standby rail.",
    date: "2026-01-22",
  },
  {
    platform: "tiktok",
    title: "How we test T-Con boards",
    url: "https://www.tiktok.com/@tvrepairktm/video/7480000000000000002",
    description: "Simple signal-path checks for vertical lines and image flicker.",
    date: "2026-01-11",
  },
  {
    platform: "tiktok",
    title: "Speaker distortion fix",
    url: "https://www.tiktok.com/@tvrepairktm/video/7480000000000000003",
    description: "Audio stage inspection and connector cleaning in under a minute.",
    date: "2026-01-02",
  },
];
