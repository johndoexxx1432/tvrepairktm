export const siteBrand = "TV Repair Kathmandu";
export const defaultOgImage = "/og/tv-repair-kathmandu.svg";

export const businessInfo = {
  name: siteBrand,
  description:
    "TV Repair Kathmandu provides LED, Smart TV, LCD, OLED, Android TV, motherboard, display, panel, sound, power, installation and electronics repair services across Kathmandu Valley.",
  phone: process.env.VITE_BUSINESS_PHONE || "+977-9800000000",
  email: process.env.VITE_BUSINESS_EMAIL || "tvrepairkathmandu@gmail.com",
  address:
    process.env.VITE_BUSINESS_ADDRESS ||
    "Asan Bazar, New Road, Kathmandu, Nepal",
  locality: "Kathmandu",
  region: "Bagmati Province",
  country: "NP",
  postalCode: process.env.VITE_BUSINESS_POSTAL_CODE || "44600",
  openingHours: process.env.VITE_BUSINESS_OPENING_HOURS || "Su-Sa 09:00-18:00",
  priceRange: "$$",
  serviceAreas: [
    "Kathmandu",
    "Asan Bazar",
    "New Road",
    "Kathmandu Valley",
    "Lalitpur",
    "Bhaktapur",
  ],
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

export const serviceLandingPages = [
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
    faqs: commonFaqs,
  },
  {
    slug: "smart-tv-repair-kathmandu",
    title: "Smart TV Repair in Kathmandu",
    shortTitle: "Smart TV Repair",
    metaTitle:
      "Smart TV Repair Kathmandu | Apps, Wi-Fi, Display & Board Repair",
    metaDescription:
      "Smart TV repair in Kathmandu for internet, app, Android TV, display, motherboard, power and audio issues. Home service available in Kathmandu Valley.",
    keywords: [
      "smart TV repair Kathmandu",
      "Android TV repair Kathmandu",
      "Smart TV internet problems",
      "TV technician Kathmandu",
    ],
    intro:
      "We diagnose smart TV software, connectivity and hardware issues, including app crashes, Wi-Fi problems, boot loops, display faults and board-level failures.",
    highlights: [
      "Smart TV setup and configuration",
      "Wi-Fi, app and Android TV troubleshooting",
      "Display, audio, power and board repairs",
    ],
    problems: [
      "Smart TV stuck on logo",
      "Apps not opening",
      "Wi-Fi keeps disconnecting",
      "No picture or sound",
    ],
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
      "Get Samsung TV diagnosis for common LED and Smart TV problems including screen, sound, power, backlight and main board faults.",
    highlights: [
      "Samsung LED and Smart TV checks",
      "Power, sound and display troubleshooting",
      "Part and repair feasibility guidance",
    ],
    problems: [
      "Samsung TV no picture",
      "TV stuck on logo",
      "HDMI or smart features not working",
      "Intermittent power",
    ],
    faqs: commonFaqs,
  },
  {
    slug: "lg-tv-repair-kathmandu",
    title: "LG TV Repair in Kathmandu",
    shortTitle: "LG TV Repair",
    metaTitle: "LG TV Repair Kathmandu | LED, OLED, Smart TV Service",
    metaDescription:
      "LG TV repair in Kathmandu for LED, OLED and Smart TV display, sound, motherboard, power and setup issues across Kathmandu Valley.",
    keywords: [
      "LG TV repair Kathmandu",
      "OLED TV repair",
      "LED TV repair Kathmandu",
      "TV service center Kathmandu",
    ],
    intro:
      "We support LG LED, OLED and Smart TV repair needs with practical diagnosis for picture, sound, connectivity and power problems.",
    highlights: [
      "LG display and backlight checks",
      "Smart TV and connectivity troubleshooting",
      "Board-level diagnosis guidance",
    ],
    problems: [
      "LG TV black screen",
      "No sound",
      "Wi-Fi not connecting",
      "TV turns off by itself",
    ],
    faqs: commonFaqs,
  },
  {
    slug: "sony-tv-repair-kathmandu",
    title: "Sony TV Repair in Kathmandu",
    shortTitle: "Sony TV Repair",
    metaTitle: "Sony TV Repair Kathmandu | Bravia LED & Smart TV Service",
    metaDescription:
      "Sony TV repair in Kathmandu for Bravia LED and Smart TV display, sound, power, software and motherboard faults with local service support.",
    keywords: [
      "Sony TV repair Kathmandu",
      "Bravia TV repair",
      "smart TV repair Kathmandu",
      "TV technician Kathmandu",
    ],
    intro:
      "Sony Bravia and Smart TV faults can involve software, power supply, backlight, panel or main board issues. We help identify the practical repair path.",
    highlights: [
      "Sony Bravia issue diagnosis",
      "Power and display fault checks",
      "Software and connectivity support",
    ],
    problems: [
      "Sony TV blinking light",
      "No picture",
      "Apps not loading",
      "Audio output problem",
    ],
    faqs: commonFaqs,
  },
  {
    slug: "android-tv-repair-kathmandu",
    title: "Android TV Repair in Kathmandu",
    shortTitle: "Android TV Repair",
    metaTitle:
      "Android TV Repair Kathmandu | Software, Apps & Hardware Service",
    metaDescription:
      "Android TV repair in Kathmandu for app errors, boot loops, Wi-Fi problems, remote issues, setup, display faults and power problems.",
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
      "Smart TV setup and Wi-Fi configuration",
      "Cable and input organization",
    ],
    problems: [
      "Need secure wall mount setup",
      "New smart TV needs configuration",
      "HDMI or device setup",
      "Remote and account setup",
    ],
    faqs: commonFaqs,
  },
  {
    slug: "home-tv-repair-kathmandu",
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
    faqs: commonFaqs,
  },
];

export const baseRouteMeta = {
  "/": {
    title: "TV Repair Kathmandu | TV & Electronics Repair in Kathmandu Valley",
    description:
      "Trusted TV repair in Kathmandu for LED, Smart, LCD, OLED and Android TVs. Home service, display, motherboard, power, sound and installation support across Kathmandu Valley.",
    keywords: [
      "TV repair Kathmandu",
      "TV repair near me",
      "LED TV repair Kathmandu",
      "smart TV repair Kathmandu",
      "electronics repair Kathmandu",
    ],
    priority: "1.0",
    changefreq: "weekly",
  },
  "/services": {
    title:
      "TV Repair Services Kathmandu | LED, Smart TV, Display & Installation",
    description:
      "Explore TV Repair Kathmandu services for LED, Smart, LCD, OLED, Android TV, display, panel, motherboard, power, sound and installation needs.",
    keywords: [
      "TV service center Kathmandu",
      "TV repair New Road",
      "TV repair Asan",
      "TV motherboard repair",
      "TV installation service",
    ],
    priority: "0.9",
    changefreq: "weekly",
  },
  "/about": {
    title: "About TV Repair Kathmandu | Local Electronics Repair Team",
    description:
      "Learn about TV Repair Kathmandu, a local electronics and TV repair service center focused on Kathmandu, Asan, New Road and Kathmandu Valley.",
    keywords: [
      "best TV repair center in Kathmandu",
      "experienced TV technician in Kathmandu",
      "electronics repair Kathmandu",
    ],
    priority: "0.7",
    changefreq: "monthly",
  },
  "/contact": {
    title: "Contact TV Repair Kathmandu | Asan, New Road & Kathmandu Valley",
    description:
      "Contact TV Repair Kathmandu for TV repair in Asan, New Road and across Kathmandu Valley. Ask about home service, diagnosis and repair timing.",
    keywords: [
      "TV repair New Road",
      "TV repair Asan",
      "TV repairing center near me",
      "TV mechanic Kathmandu",
    ],
    priority: "0.85",
    changefreq: "monthly",
  },
  "/faq": {
    title: "TV Repair FAQs Kathmandu | Cost, Warranty, Brands & Home Service",
    description:
      "Answers about TV repair cost, home service areas, repair duration, warranty, supported brands and common TV problems in Kathmandu.",
    keywords: [
      "TV repair cost Kathmandu",
      "TV repair warranty",
      "brands supported TV repair Kathmandu",
    ],
    priority: "0.75",
    changefreq: "monthly",
  },
  "/blog": {
    title: "TV Repair Blog Kathmandu | Maintenance, Problems & Smart TV Tips",
    description:
      "Read TV repair tips for Kathmandu customers, including black screen, no power, smart TV internet issues and power fluctuation protection in Nepal.",
    keywords: [
      "TV maintenance tips",
      "TV not turning on solutions",
      "Smart TV internet problems",
      "power fluctuation in Nepal",
    ],
    priority: "0.75",
    changefreq: "weekly",
  },
  "/repair": {
    title: "Request TV Repair in Kathmandu | Home Service Available",
    description:
      "Request TV repair in Kathmandu Valley for TV display problems, no power, sound issues, motherboard faults, setup and installation support.",
    keywords: [
      "home TV repair Kathmandu",
      "TV technician Kathmandu",
      "affordable TV repair Kathmandu",
    ],
    priority: "0.55",
    changefreq: "monthly",
    robots: "noindex,follow",
  },
  "/track": {
    title: "Track TV Repair Status | TV Repair Kathmandu",
    description:
      "Track your repair request status with TV Repair Kathmandu using your repair details or ticket information.",
    keywords: [
      "track TV repair Kathmandu",
      "TV repair status",
      "TV service center Kathmandu",
    ],
    robots: "noindex,nofollow",
    priority: "0.2",
    changefreq: "monthly",
  },
  "/why-choose-us": {
    title: "Why Choose TV Repair Kathmandu",
    description:
      "Reasons Kathmandu Valley customers choose TV Repair Kathmandu for clear diagnosis and practical electronics repair support.",
    priority: "0.65",
    changefreq: "monthly",
  },
  "/tips": {
    title: "TV Care Tips Kathmandu",
    description:
      "Practical TV care, setup and troubleshooting tips for Kathmandu homes and businesses.",
    priority: "0.65",
    changefreq: "monthly",
  },
  "/works": {
    title: "Our TV Repair Work Kathmandu",
    description:
      "See TV repair work and service examples from TV Repair Kathmandu.",
    priority: "0.55",
    changefreq: "weekly",
  },
  "/products": {
    title: "TV & Electronics Products Kathmandu",
    description:
      "Browse public TV and electronics products available from TV Repair Kathmandu.",
    priority: "0.55",
    changefreq: "weekly",
  },
  "/warranty": {
    title: "TV Repair Warranty Information Kathmandu",
    description:
      "Understand warranty guidance for TV repair and electronics service work in Kathmandu.",
    priority: "0.45",
    changefreq: "monthly",
  },
  "/privacy-policy": {
    title: "Privacy Policy | TV Repair Kathmandu",
    description:
      "Privacy policy for TV Repair Kathmandu customers and website visitors.",
    priority: "0.25",
    changefreq: "yearly",
  },
  "/terms-of-use": {
    title: "Terms of Use | TV Repair Kathmandu",
    description: "Terms of use for TV Repair Kathmandu website and services.",
    priority: "0.25",
    changefreq: "yearly",
  },
  "/careers": {
    title: "Careers | TV Repair Kathmandu",
    description: "Career opportunities with TV Repair Kathmandu.",
    priority: "0.35",
    changefreq: "monthly",
  },
};

for (const service of serviceLandingPages) {
  baseRouteMeta[`/services/${service.slug}`] = {
    title: service.metaTitle,
    description: service.metaDescription,
    keywords: service.keywords,
    priority: "0.85",
    changefreq: "monthly",
    service,
  };
}

export const noindexPrefixes = [
  "/admin",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/profile",
  "/settings",
  "/change-password",
  "/notifications",
  "/track/",
  "/records",
];
