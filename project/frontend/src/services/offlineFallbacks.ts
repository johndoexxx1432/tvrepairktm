import {
  AboutUsPageContent,
  BlogPost,
  CareersPageInfo,
  ContactPageContent,
  FAQItem,
  FAQPageContent,
  HeroSlide,
  Product,
  ProductCategory,
  ProductCondition,
  PostStatus,
  Review,
  ReviewTarget,
  ServicesPageContent,
  SimplePolicyContent,
  WhyChooseUsPageContent,
  JobOpening,
  JobType,
  WorksPageContent,
} from "../types";

export const offlineAboutUsContent: AboutUsPageContent = {
  id: "offline-about",
  header: {
    title: "About TV Repair Kathmandu",
    subtitle: "Trusted neighborhood technicians keeping your screens bright.",
  },
  sections: [],
};

export const offlineServicesContent: ServicesPageContent = {
  id: "offline-services",
  header: {
    title: "Our Services",
    subtitle: "Fast diagnostics, honest quotes, and quality repairs.",
  },
  serviceItems: [],
  supportedBrands: [],
  supportedBrandsSection: { title: "Brands We Service" },
  serviceItemsSection: { title: "Popular Repairs" },
  closingCta: {
    title: "Need help today?",
    description: "Call, message, or drop by our workshop for quick assistance.",
    ctaText: "Call now",
    ctaLink: "tel:+9779800000000",
  },
};

export const offlineWhyChooseUsContent: WhyChooseUsPageContent = {
  id: "offline-why-us",
  header: {
    title: "Why Choose Us",
    subtitle: "Local experts with transparent pricing and genuine parts.",
  },
  benefitItems: [],
  benefitItemsSection: { title: "What you get" },
  closingCta: {
    title: "Ready for a visit?",
    description: "Schedule a pickup or walk in with your TV.",
    cta1Text: "Book a repair",
    cta1Link: "#contact",
  },
};

export const offlineContactContent: ContactPageContent = {
  header: {
    title: "Contact TV Repair Kathmandu",
    subtitle: "We're available every day for urgent fixes and scheduled visits.",
  },
  contactInfo: {
    address: "TV Repair Kathmandu, New Baneshwor, Kathmandu",
    phones: ["+977-9800000000"],
    email: "tvrepairkathmandu@gmail.com",
    hours: "7 days a week, 8 AM - 7 PM",
  },
  locationInfo: {
    mapPlaceholderText: "Map coming soon",
    accessibilityInfo: "Ground-floor access with nearby parking.",
  },
  formSection: { title: "Request a repair" },
  detailsSection: { title: "Visit our workshop" },
};

export const offlineFaqPageContent: FAQPageContent = {
  id: "offline-faq",
  title: "Frequently Asked Questions",
  body: "Common answers while we reconnect to the API.",
  header: {
    title: "Need quick answers?",
    subtitle: "Here are responses to the questions we hear most often.",
  },
  faqListSection: {
    title: "General Questions",
    description: "",
    items: [],
  },
  geminiSection: {
    title: "Still need help?",
    description: "Reach us via phone or WhatsApp and we'll respond quickly.",
  },
};

const nowIso = () => new Date().toISOString();

export const offlinePrivacyPolicy: SimplePolicyContent = {
  id: "offline-privacy",
  pageTitle: "Privacy Policy",
  content: "We'll only use your contact details to schedule and update repairs.",
  lastUpdated: nowIso(),
};

export const offlineTermsOfUse: SimplePolicyContent = {
  id: "offline-terms",
  pageTitle: "Terms of Use",
  content: "By submitting a repair request you agree to our standard service terms.",
  lastUpdated: nowIso(),
};

export const offlineWarrantyInfo: SimplePolicyContent = {
  id: "offline-warranty",
  pageTitle: "Warranty",
  content: "All standard repairs include a 90-day service warranty.",
  lastUpdated: nowIso(),
};

export const offlineCareersInfo: CareersPageInfo = {
  pageTitle: "Careers",
  introductionText: "We're always looking for passionate electronics technicians.",
  whyWorkWithUsSectionTitle: "Grow with a supportive local team",
  whyWorkWithUsContent:
    "Send us your CV and we will reach out when a matching role opens.",
  lastUpdated: nowIso(),
};


export const offlineWorksPageContent: WorksPageContent = {
  header: {
    title: "Our Works",
    subtitle: "Public completed repairs from our workshop. Explore recent fixes and track individual jobs.",
  },
  labels: {
    badge: "Our Work",
    emptyState: "No completed public repair works available yet.",
  },
};

export const offlineHeroSlides: HeroSlide[] = [
  {
    id: "offline-slide-1",
    title: "TV not turning on?",
    subtitle: "We handle power, panel, and board-level issues the same day.",
    imageUrl: "https://placehold.co/1200x600?text=TV+Repair+Kathmandu",
    ctaText: "Request pickup",
    ctaLink: "#contact",
    order: 1,
    isActive: true,
  },
];

export const offlineFaqItems: FAQItem[] = [
  {
    id: "offline-faq-1",
    question: "Do you offer home pickup?",
    answer: "Yes, we can pick up your TV in the Kathmandu valley and return it after repair.",
    order: 1,
  },
  {
    id: "offline-faq-2",
    question: "How long does a typical repair take?",
    answer: "Most fixes are completed within 24-48 hours depending on parts availability.",
    order: 2,
  },
];

export const offlineBlogPosts: BlogPost[] = [
  {
    id: "offline-blog-1",
    title: "Quick tips before you call a technician",
    snippet: "Three steps to try before booking a visit for your TV.",
    content:
      "Check the power cable, try a different socket, and reboot your set-top box. If the issue persists, we're here to help.",
    authorId: "system",
    createdAt: nowIso(),
    updatedAt: nowIso(),
    fullContentBlocks: [],
    status: PostStatus.Published,
    category: "Guides",
    imageUrls: ["https://placehold.co/800x450?text=TV+Tips"],
  },
];

export const offlineReviews: Review[] = [
  {
    id: "offline-review-1",
    content: "Prompt pickup and clear communication throughout the repair process.",
    targetId: "general",
    targetType: "general" as ReviewTarget,
    userId: "guest",
    authorId: "guest",
    rating: 5,
    title: "Great experience",
    timestamp: nowIso(),
    isApproved: true,
  },
  {
    id: "offline-review-2",
    content: "They fixed our display issue within a day. Highly recommended!",
    targetId: "general",
    targetType: "general" as ReviewTarget,
    userId: "guest2",
    authorId: "guest2",
    rating: 5,
    title: "Fast and reliable",
    timestamp: nowIso(),
    isApproved: true,
  },
];

export const offlineProducts: Product[] = [
  {
    id: "offline-product-1",
    name: "Universal TV Remote",
    description: "Compatible with most major brands and models.",
    price: 1200,
    category: ProductCategory.Accessory,
    condition: ProductCondition.New,
    imageUrls: ["https://placehold.co/600x400?text=Remote"],
    isPublished: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

export const offlineJobOpenings: JobOpening[] = [
  {
    id: "offline-job-1",
    title: "Electronics Technician",
    description: "Diagnose and repair LED/LCD/Smart TVs with a friendly customer experience.",
    location: "Kathmandu",
    salaryRange: "Competitive",
    jobType: JobType.FullTime,
    responsibilities: ["Board-level troubleshooting", "Customer updates"],
    requirements: ["2+ years experience", "Knowledge of common TV brands"],
    benefits: ["Tools provided", "Supportive team"],
    deadline: nowIso(),
    isPublished: true,
  },
];

export const offlineRepairRequests = [];
