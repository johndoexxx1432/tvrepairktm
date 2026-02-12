import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



const router = Router();

const parsePageContent = (rawContent: any): Record<string, any> | null => {
  if (rawContent === null || rawContent === undefined) return null;

  // If DB returns JSON object (Prisma Json), return as-is
  if (typeof rawContent === "object") return rawContent;

  // If DB returns string, try to JSON.parse
  if (typeof rawContent === "string") {
    try {
      const parsed = JSON.parse(rawContent);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  return null;
};


const sanitizeJsonValue = (value: any): any => {
    if (Array.isArray(value)) {
        return value.map((item) => sanitizeJsonValue(item));
    }

    if (value && typeof value === 'object') {
        return Object.entries(value).reduce<Record<string, any>>((acc, [key, nestedValue]) => {
            if (nestedValue === undefined) return acc;
            acc[key] = sanitizeJsonValue(nestedValue);
            return acc;
        }, {});
    }

    return value;
};
const fallbackPages: Record<string, any> = {
    "about-us": {
        id: "about-us",
        content: {
            header: { title: "About TV Repair Kathmandu", subtitle: "Your trusted local experts." },
            sections: [],
        },
    },
    services: {
        id: "services",
        content: {
            header: { title: "Our Services", subtitle: "Comprehensive repair solutions." },
            serviceItems: [],
            supportedBrands: [],
            supportedBrandsSection: { title: "Brands We Service" },
            serviceItemsSection: { title: "What We Do" },
            closingCta: {
                title: "Get in Touch",
                description: "Ready for a repair?",
                ctaText: "Request Repair",
                ctaLink: "/repair",
            },
        },
    },
    "why-choose-us": {
        id: "why-choose-us",
        content: {
            header: { title: "Why Choose Us", subtitle: "The best choice for your TV." },
            benefitItems: [],
            benefitItemsSection: { title: "Our Benefits" },
            closingCta: {
                title: "Get Started",
                description: "Let's fix it",
                cta1Text: "Repair Now",
                cta1Link: "/repair",
            },
        },
    },
    contact: {
        id: "contact",
        content: {
            header: { title: "Contact Us", subtitle: "Get in touch." },
            contactInfo: {
                address: "Ason Chowk, Kathmandu",
                phones: ["+977-9813350052"],
                email: "tvrepairkathmandu@gmail.com",
                hours: "Sun-Fri: 10am-8pm",
            },
            locationInfo: {
                mapPlaceholderText: "Map will be available soon.",
                accessibilityInfo: "Our shop is located on the ground floor.",
            },
            formSection: { title: "Send Us a Message" },
            detailsSection: { title: "Our Details" },
        },
    },
    faq: {
        id: "faq",
        content: {
            id: "faq",
            header: { title: "FAQ", subtitle: "Your questions answered." },
            faqListSection: { title: "Common Questions" },
            geminiSection: { title: "Ask our AI" },
        },
    },
    "privacy-policy": {
        id: "privacy-policy",
        content: {
            id: "privacy-policy",
            pageTitle: "Privacy Policy",
            content: "Default privacy policy content. Please update.",
            lastUpdated: new Date().toISOString(),
        },
    },
    "terms-of-use": {
        id: "terms-of-use",
        content: {
            id: "terms-of-use",
            pageTitle: "Terms of Use",
            content: "Default terms of use. Please update.",
            lastUpdated: new Date().toISOString(),
        },
    },
    "warranty-info": {
        id: "warranty-info",
        content: {
            id: "warranty-info",
            pageTitle: "Warranty Information",
            content: "Default warranty info. Please update.",
            lastUpdated: new Date().toISOString(),
        },
    },
    careers: {
        id: "careers",
        content: {
            id: "careers",
            pageTitle: "Careers",
            introductionText: "Join our team!",
            whyWorkWithUsSectionTitle: "Why Choose Us ?",
            whyWorkWithUsContent: "We offer great benefits.",
            lastUpdated: new Date().toISOString(),
        },
    },
    "our-works": {
        id: "our-works",
        content: {
            header: {
                title: "Our Works",
                subtitle: "Public completed repairs from our workshop. Explore recent fixes and track individual jobs.",
            },
            labels: {
                badge: "Our Work",
                emptyState: "No completed public repair works available yet.",
            },
        },
    },
};

const fallbackCollections = {
    heroSlide: [
        {
            id: "fallback-hero-1",
            title: "Fast & Reliable TV Repair",
            description: "Expert technicians ready to help.",
            imageUrl: "/placeholder/hero.jpg",
            createdAt: new Date().toISOString(),
        },
    ],
    fAQItem: [
        {
            id: "fallback-faq-1",
            question: "How long does a repair take?",
            answer: "Most repairs are completed within 48 hours.",
        },
    ],
    jobOpening: [],
};

// GET all of a certain type of content, e.g., /content/hero-slides
const getContentCollection = async (model: 'heroSlide' | 'fAQItem' | 'jobOpening', res: any) => {
    try {
        // @ts-ignore
        const items = await prisma[model].findMany();
        res.json(items);
    } catch (e: any) {
        console.error(`Failed to fetch ${model}s from database, returning fallback.`, e.message);
        // @ts-ignore
        res.json(fallbackCollections[model] || []);
    }
};

router.get('/hero-slides', (req, res) => getContentCollection('heroSlide', res));
router.get('/faq-items', (req, res) => getContentCollection('fAQItem', res));
router.get('/job-openings', (req, res) => getContentCollection('jobOpening', res));


// GET specific page content, e.g., /content/about-us
// GET specific page content, e.g., /content/about-us
router.get('/:pageName', async (req, res) => {
    try {
        const page = await prisma.pageContent.findUnique({
            where: { id: req.params.pageName }
        });

        // Always return a consistent JSON structure
        return res.json({
            id: req.params.pageName,
            content: parsePageContent(page?.content || null),
            updatedAt: page?.updatedAt || null
        });

    } catch (error: any) {
         const fallback = fallbackPages[req.params.pageName];
        if (fallback) {
            console.error(`Failed to fetch page content for ${req.params.pageName}, returning fallback.`, error.message);
            return res.json(fallback);
        }
        return res.status(500).json({
            message: "Failed to fetch page content",
            error: error.message
        });
    }
});



// Admin: Update specific page content
router.put('/:pageName', authMiddleware, adminMiddleware, async (req, res) => {
  const hasContentKey = Object.prototype.hasOwnProperty.call(req.body || {}, 'content');
  const incomingContent = hasContentKey ? req.body.content : req.body;

  if (incomingContent === null || incomingContent === undefined || typeof incomingContent !== 'object') {
    return res.status(400).json({ message: 'Invalid page content payload.' });
  }

  const content = sanitizeJsonValue(incomingContent);

  try {
    const updatedContent = await prisma.pageContent.upsert({
      where: { id: req.params.pageName },
      update: { content },
      create: { id: req.params.pageName, content },
    });

    return res.json({
      id: req.params.pageName,
      content: parsePageContent(updatedContent.content),
      updatedAt: updatedContent.updatedAt,
    });
  } catch (e: any) {
    return res.status(500).json({ message: 'Failed to update page content', error: e.message });
  }
});

// Admin: CRUD for Hero Slides
router.post('/hero-slides', authMiddleware, adminMiddleware, async (req, res) => { try { const slide = await prisma.heroSlide.create({data: req.body}); res.status(201).json(slide); } catch(e:any) {res.status(500).json({message: e.message})} });
router.put('/hero-slides/:id', authMiddleware, adminMiddleware, async (req, res) => { try { const slide = await prisma.heroSlide.update({where: {id: req.params.id}, data: req.body}); res.json(slide); } catch(e:any) {res.status(500).json({message: e.message})} });
router.delete('/hero-slides/:id', authMiddleware, adminMiddleware, async (req, res) => { try { await prisma.heroSlide.delete({where: {id: req.params.id}}); res.status(204).send(); } catch(e:any) {res.status(500).json({message: e.message})} });

// Admin: CRUD for FAQ Items
router.post('/faq-items', authMiddleware, adminMiddleware, async (req, res) => { try { const item = await prisma.fAQItem.create({data: req.body}); res.status(201).json(item); } catch(e:any) {res.status(500).json({message: e.message})} });
router.put('/faq-items/:id', authMiddleware, adminMiddleware, async (req, res) => { try { const item = await prisma.fAQItem.update({where: {id: req.params.id}, data: req.body}); res.json(item); } catch(e:any) {res.status(500).json({message: e.message})} });
router.delete('/faq-items/:id', authMiddleware, adminMiddleware, async (req, res) => { try { await prisma.fAQItem.delete({where: {id: req.params.id}}); res.status(204).send(); } catch(e:any) {res.status(500).json({message: e.message})} });

// Admin: CRUD for Job Openings
router.post('/job-openings', authMiddleware, adminMiddleware, async (req, res) => { try { const job = await prisma.jobOpening.create({data: req.body}); res.status(201).json(job); } catch(e:any) {res.status(500).json({message: e.message})} });
router.put('/job-openings/:id', authMiddleware, adminMiddleware, async (req, res) => { try { const job = await prisma.jobOpening.update({where: {id: req.params.id}, data: req.body}); res.json(job); } catch(e:any) {res.status(500).json({message: e.message})} });
router.delete('/job-openings/:id', authMiddleware, adminMiddleware, async (req, res) => { try { await prisma.jobOpening.delete({where: {id: req.params.id}}); res.status(204).send(); } catch(e:any) {res.status(500).json({message: e.message})} });


export default router;
