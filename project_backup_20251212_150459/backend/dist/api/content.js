import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/requireAdmin.js";
const router = Router();
// GET all of a certain type of content, e.g., /content/hero-slides
const getContentCollection = async (model, res) => {
    try {
        // @ts-ignore
        const items = await prisma[model].findMany();
        res.json(items);
    }
    catch (e) {
        res.status(500).json({ message: `Failed to fetch ${model}s`, error: e.message });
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
            content: page?.content || null,
            updatedAt: page?.updatedAt || null
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Failed to fetch page content",
            error: error.message
        });
    }
});
// Admin: Update specific page content
router.put('/:pageName', authMiddleware, adminMiddleware, async (req, res) => {
    const { content } = req.body;
    try {
        const updatedContent = await prisma.pageContent.upsert({
            where: { id: req.params.pageName },
            update: { content },
            create: { id: req.params.pageName, content },
        });
        res.json(updatedContent.content);
    }
    catch (e) {
        res.status(500).json({ message: 'Failed to update page content', error: e.message });
    }
});
// Admin: CRUD for Hero Slides
router.post('/hero-slides', authMiddleware, adminMiddleware, async (req, res) => { try {
    const slide = await prisma.heroSlide.create({ data: req.body });
    res.status(201).json(slide);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.put('/hero-slides/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    const slide = await prisma.heroSlide.update({ where: { id: req.params.id }, data: req.body });
    res.json(slide);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.delete('/hero-slides/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    await prisma.heroSlide.delete({ where: { id: req.params.id } });
    res.status(204).send();
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
// Admin: CRUD for FAQ Items
router.post('/faq-items', authMiddleware, adminMiddleware, async (req, res) => { try {
    const item = await prisma.fAQItem.create({ data: req.body });
    res.status(201).json(item);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.put('/faq-items/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    const item = await prisma.fAQItem.update({ where: { id: req.params.id }, data: req.body });
    res.json(item);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.delete('/faq-items/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    await prisma.fAQItem.delete({ where: { id: req.params.id } });
    res.status(204).send();
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
// Admin: CRUD for Job Openings
router.post('/job-openings', authMiddleware, adminMiddleware, async (req, res) => { try {
    const job = await prisma.jobOpening.create({ data: req.body });
    res.status(201).json(job);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.put('/job-openings/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    const job = await prisma.jobOpening.update({ where: { id: req.params.id }, data: req.body });
    res.json(job);
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
router.delete('/job-openings/:id', authMiddleware, adminMiddleware, async (req, res) => { try {
    await prisma.jobOpening.delete({ where: { id: req.params.id } });
    res.status(204).send();
}
catch (e) {
    res.status(500).json({ message: e.message });
} });
export default router;
//# sourceMappingURL=content.js.map