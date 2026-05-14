export const SITE_BRAND = "TV Repair Kathmandu";

const rawSiteUrl =
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "");

export const SITE_URL = String(rawSiteUrl || "")
  .trim()
  .replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/og/tv-repair-kathmandu.svg";

export const BUSINESS_INFO = {
  name: SITE_BRAND,
  legalType: ["LocalBusiness", "ElectronicsStore", "RepairService"],
  description:
    "TV Repair Kathmandu provides LED, Smart TV, LCD, OLED, Android TV, motherboard, display, panel, sound, power, installation and electronics repair services across Kathmandu Valley.",
  phone: import.meta.env.VITE_BUSINESS_PHONE || "+977-9800000000",
  email: import.meta.env.VITE_BUSINESS_EMAIL || "tvrepairkathmandu@gmail.com",
  address:
    import.meta.env.VITE_BUSINESS_ADDRESS ||
    "Asan Bazar, New Road, Kathmandu, Nepal",
  locality: "Kathmandu",
  region: "Bagmati Province",
  country: "NP",
  postalCode: import.meta.env.VITE_BUSINESS_POSTAL_CODE || "44600",
  latitude: import.meta.env.VITE_BUSINESS_LATITUDE,
  longitude: import.meta.env.VITE_BUSINESS_LONGITUDE,
  openingHours:
    import.meta.env.VITE_BUSINESS_OPENING_HOURS || "Su-Sa 09:00-18:00",
  priceRange: "$$",
  serviceAreas: [
    "Kathmandu",
    "Asan Bazar",
    "New Road",
    "Kathmandu Valley",
    "Lalitpur",
    "Bhaktapur",
  ],
  sameAs: [
    import.meta.env.VITE_FACEBOOK_URL,
    import.meta.env.VITE_INSTAGRAM_URL,
    import.meta.env.VITE_TIKTOK_URL,
    import.meta.env.VITE_YOUTUBE_URL,
  ].filter(Boolean) as string[],
};

export type ServiceLandingPage = {
  slug: string;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  intro: string;
  highlights: string[];
  problems: string[];
  localNote: string;
  faqs: Array<{ question: string; answer: string }>;
};

const commonFaqs = [
  {
    question: "Do you provide home TV repair service in Kathmandu?",
    answer:
      "Yes. Home service is available across Kathmandu Valley whenever the issue can be diagnosed or repaired on-site. Workshop repair may be recommended for panel, motherboard or advanced component work.",
  },
  {
    question: "How long does TV repair usually take?",
    answer:
      "Basic diagnosis can often be completed quickly, while repair time depends on the fault, TV brand, part availability and testing requirements.",
  },
];

export const SERVICE_LANDING_PAGES: ServiceLandingPage[] = [
  {
    slug: "led-tv-repair-kathmandu",
    title: "LED TV Repair in Kathmandu",
    shortTitle: "LED TV Repair",
    metaTitle: "LED TV Repair Kathmandu | Display, Power & Sound Service",
    metaDescription:
      "Professional LED TV repair in Kathmandu for display problems, no power, sound issues, backlight faults and motherboard repair with home service options.",
    keywords: [
      "LED TV repair Kathmandu",
      "TV display problem",
      "TV not turning on",
      "home TV repair Kathmandu",
    ],
    intro:
      "Get careful LED TV diagnosis and repair for screen, backlight, sound, power and board faults from technicians serving homes and businesses in Kathmandu Valley.",
    highlights: [
      "Backlight and display fault diagnosis",
      "Power supply and motherboard repair",
      "Home visit or service-center support",
    ],
    problems: [
      "TV has sound but no picture",
      "Screen flickers or gets dim",
      "TV does not turn on",
      "Lines or patches on display",
    ],
    localNote:
      "Helpful for customers searching near New Road, Asan Bazar and wider Kathmandu for reliable LED TV service.",
    faqs: commonFaqs,
  },
  {
    slug: "smart-tv-repair-kathmandu",
    title: "Smart TV Repair in Kathmandu",
    shortTitle: "Smart TV Repair",
    metaTitle:
      "Smart TV Repair Kathmandu | Apps, Wi‑Fi, Display & Board Repair",
    metaDescription:
      "Smart TV repair in Kathmandu for internet, app, Android TV, display, motherboard, power and audio issues. Home service available in Kathmandu Valley.",
    keywords: [
      "smart TV repair Kathmandu",
      "Android TV repair Kathmandu",
      "Smart TV internet problems",
      "TV technician Kathmandu",
    ],
    intro:
      "We diagnose smart TV software, connectivity and hardware issues, including app crashes, Wi‑Fi problems, boot loops, display faults and board-level failures.",
    highlights: [
      "Smart TV setup and configuration",
      "Wi‑Fi, app and Android TV troubleshooting",
      "Display, audio, power and board repairs",
    ],
    problems: [
      "Smart TV stuck on logo",
      "Apps not opening",
      "Wi‑Fi keeps disconnecting",
      "No picture or sound",
    ],
    localNote:
      "Designed for Kathmandu Valley customers who need smart TV repair near them without keyword-heavy claims.",
    faqs: commonFaqs,
  },
  {
    slug: "samsung-tv-repair-kathmandu",
    title: "Samsung TV Repair in Kathmandu",
    shortTitle: "Samsung TV Repair",
    metaTitle: "Samsung TV Repair Kathmandu | LED, Smart TV & Display Service",
    metaDescription:
      "Samsung TV repair in Kathmandu for LED, Smart TV, display, sound, motherboard and power faults with transparent diagnosis and home service options.",
    keywords: [
      "Samsung TV repair Kathmandu",
      "TV repair Nepal",
      "TV motherboard repair",
      "TV screen repair",
    ],
    intro:
      "Get Samsung TV diagnosis for common LED, Smart TV, panel, power and audio faults from a local Kathmandu repair team.",
    highlights: [
      "Samsung LED and Smart TV support",
      "Power, display and sound diagnosis",
      "Repair guidance before major part replacement",
    ],
    problems: [
      "Samsung TV blinking red light",
      "No picture",
      "HDMI or input failure",
      "Sound but black screen",
    ],
    localNote:
      "Convenient for Samsung TV owners around Asan, New Road and Kathmandu Valley.",
    faqs: commonFaqs,
  },
  {
    slug: "lg-tv-repair-kathmandu",
    title: "LG TV Repair in Kathmandu",
    shortTitle: "LG TV Repair",
    metaTitle: "LG TV Repair Kathmandu | OLED, LED, Smart TV Service",
    metaDescription:
      "LG TV repair in Kathmandu for OLED, LED and Smart TV screen, sound, power, motherboard and setup issues. Local home service available.",
    keywords: [
      "LG TV repair Kathmandu",
      "OLED TV repair",
      "TV panel repair",
      "TV service center Kathmandu",
    ],
    intro:
      "We support LG LED, OLED and Smart TVs with careful fault isolation for display, panel, power, sound and setup problems.",
    highlights: [
      "LG OLED and LED diagnostics",
      "Picture, audio and power issue repair",
      "Smart TV setup help",
    ],
    problems: [
      "LG TV black screen",
      "WebOS app issues",
      "Color or panel defects",
      "TV turns off repeatedly",
    ],
    localNote:
      "Local LG TV repair support for Kathmandu, New Road, Asan and nearby Valley areas.",
    faqs: commonFaqs,
  },
  {
    slug: "sony-tv-repair-kathmandu",
    title: "Sony TV Repair in Kathmandu",
    shortTitle: "Sony TV Repair",
    metaTitle: "Sony TV Repair Kathmandu | Bravia, Android TV & Display Repair",
    metaDescription:
      "Sony TV repair in Kathmandu for Bravia and Android TV display, motherboard, power, audio, software and setup issues with home service options.",
    keywords: [
      "Sony TV repair Kathmandu",
      "Android TV repair Kathmandu",
      "TV repair New Road",
      "TV repair Asan",
    ],
    intro:
      "Sony Bravia and Android TV owners can request diagnosis for boot loops, display faults, audio issues and power-related problems.",
    highlights: [
      "Sony Bravia and Android TV support",
      "Software setup and configuration",
      "Display, audio and motherboard diagnosis",
    ],
    problems: [
      "Sony TV stuck on logo",
      "Android TV apps failing",
      "No sound",
      "Power LED blinking",
    ],
    localNote:
      "Useful for Sony TV repair searches in Kathmandu Valley including New Road and Asan Bazar.",
    faqs: commonFaqs,
  },
  {
    slug: "android-tv-repair-kathmandu",
    title: "Android TV Repair in Kathmandu",
    shortTitle: "Android TV Repair",
    metaTitle:
      "Android TV Repair Kathmandu | Software, Apps & Hardware Service",
    metaDescription:
      "Android TV repair in Kathmandu for app errors, boot loops, Wi‑Fi problems, remote issues, setup, display faults and power problems.",
    keywords: [
      "Android TV repair Kathmandu",
      "remote repair",
      "setup configuration services",
      "smart TV repair home service Kathmandu",
    ],
    intro:
      "We help with Android TV setup, app troubleshooting, remote pairing, internet problems and hardware faults affecting picture, sound or power.",
    highlights: [
      "App, account and internet setup",
      "Remote pairing and configuration",
      "Hardware diagnosis when software is not enough",
    ],
    problems: [
      "Remote not working",
      "Google Play apps failing",
      "TV restarts often",
      "Cannot connect to internet",
    ],
    localNote:
      "A practical option for Android TV users needing Kathmandu Valley home service.",
    faqs: commonFaqs,
  },
  {
    slug: "tv-screen-repair-kathmandu",
    title: "TV Screen Repair in Kathmandu",
    shortTitle: "TV Screen Repair",
    metaTitle: "TV Screen Repair Kathmandu | Display, Panel & Replacement Help",
    metaDescription:
      "TV screen repair in Kathmandu for display lines, black screen, panel issues, backlight faults and screen replacement guidance.",
    keywords: [
      "TV screen repair",
      "TV display problem",
      "TV panel repair",
      "TV screen replacement",
    ],
    intro:
      "Screen problems need careful diagnosis because faults can involve the panel, backlight, T-Con board, cables or main board rather than only the screen.",
    highlights: [
      "Black screen and line diagnosis",
      "Backlight and panel issue checks",
      "Screen replacement guidance when practical",
    ],
    problems: [
      "Vertical or horizontal lines",
      "Cracked screen",
      "Picture fades after minutes",
      "Half display working",
    ],
    localNote:
      "Serving Kathmandu Valley customers who need honest display repair advice before costly parts decisions.",
    faqs: commonFaqs,
  },
  {
    slug: "tv-installation-kathmandu",
    title: "TV Installation in Kathmandu",
    shortTitle: "TV Installation",
    metaTitle: "TV Installation Kathmandu | Wall Mount & Smart TV Setup",
    metaDescription:
      "TV installation in Kathmandu including wall mount setup, smart TV configuration, cable organization and safe placement advice.",
    keywords: [
      "TV installation Kathmandu",
      "TV wall mount setup",
      "TV installation service",
      "setup configuration services",
    ],
    intro:
      "Book TV installation, wall mounting and setup support for homes, shops and offices across Kathmandu Valley.",
    highlights: [
      "Wall mount placement guidance",
      "Smart TV setup and Wi‑Fi configuration",
      "Cable and input organization",
    ],
    problems: [
      "Need secure wall mount setup",
      "New smart TV needs configuration",
      "HDMI or device setup",
      "Remote and account setup",
    ],
    localNote:
      "Available for customers around Asan, New Road and throughout Kathmandu Valley.",
    faqs: commonFaqs,
  },
  {
    slug: "home-tv-repair-service-kathmandu",
    title: "Home TV Repair Service in Kathmandu",
    shortTitle: "Home TV Repair",
    metaTitle: "Home TV Repair Service Kathmandu | TV Technician Near You",
    metaDescription:
      "Home TV repair service in Kathmandu Valley for LED, Smart, LCD, OLED and Android TV diagnosis, power, sound and setup issues.",
    keywords: [
      "home TV repair Kathmandu",
      "TV repair near me",
      "TV technician Kathmandu",
      "same day TV repair Kathmandu",
    ],
    intro:
      "Request a TV technician for convenient on-site diagnosis where suitable, with workshop support for complex motherboard, panel or component repairs.",
    highlights: [
      "Kathmandu Valley wide coverage",
      "On-site diagnosis for common issues",
      "Pickup or workshop guidance for advanced repairs",
    ],
    problems: [
      "TV not turning on",
      "No sound",
      "Setup issues",
      "Screen or motherboard fault suspected",
    ],
    localNote:
      "Built for people searching for TV repair near me in Kathmandu without unrealistic service promises.",
    faqs: commonFaqs,
  },
  {
    slug: "electronics-repair-kathmandu",
    title: "Electronics Repair in Kathmandu",
    shortTitle: "Electronics Repair",
    metaTitle: "Electronics Repair Kathmandu | TV & Home Appliance Repair",
    metaDescription:
      "Electronics repair in Kathmandu for TV, remote, setup, configuration and relevant home appliance support from a local repair service center.",
    keywords: [
      "electronics repair Kathmandu",
      "home appliance repair",
      "TV repair service in Kathmandu valley",
      "television repair shop in New Road Kathmandu",
    ],
    intro:
      "Alongside TV repair, we support relevant electronics repair needs such as remotes, setup, configuration and practical home appliance troubleshooting.",
    highlights: [
      "TV and related electronics support",
      "Remote and setup assistance",
      "Local Kathmandu repair guidance",
    ],
    problems: [
      "Remote or accessory issue",
      "Configuration problem",
      "Power-related electronics fault",
      "General repair advice needed",
    ],
    localNote:
      "A natural landing page for electronics repair searches in Kathmandu, Asan and New Road.",
    faqs: commonFaqs,
  },
];

export const PUBLIC_ROUTES = [
  "/",
  "/services",
  ...SERVICE_LANDING_PAGES.map((page) => `/services/${page.slug}`),
  "/repair",
  "/track",
  "/about",
  "/why-choose-us",
  "/contact",
  "/faq",
  "/blog",
  "/tips",
  "/works",
  "/records",
  "/products",
  "/privacy-policy",
  "/terms-of-use",
  "/warranty",
  "/careers",
];

export const NOINDEX_PATH_PREFIXES = [
  "/admin",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/profile",
  "/settings",
  "/change-password",
  "/notifications",
  "/track",
  "/records",
];

export const buildAbsoluteUrl = (path = "/") => {
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return SITE_URL ? `${SITE_URL}${cleanPath}` : cleanPath;
};

export const getCanonicalUrl = (path = "/") =>
  buildAbsoluteUrl(path.split("?")[0].replace(/\/$/, "") || "/");

export const getAssetUrl = (path = DEFAULT_OG_IMAGE) => buildAbsoluteUrl(path);
