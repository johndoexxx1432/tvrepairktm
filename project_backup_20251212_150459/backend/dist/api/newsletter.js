import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/requireAdmin.js";
const router = Router();
// POST /api/newsletter/subscribe
router.post('/subscribe', async (req, res) => {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: 'A valid email is required.' });
    }
    try {
        const subscription = await prisma.newsletterSubscription.upsert({
            where: { email },
            update: { isActive: true },
            create: { email: email, isActive: true },
        });
        res.status(200).json({ message: 'Successfully subscribed to the newsletter!' });
    }
    catch (error) {
        res.status(500).json({ message: 'Subscription failed.', error: error.message });
    }
});
// GET /api/newsletter (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const subscriptions = await prisma.newsletterSubscription.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.json(subscriptions);
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to fetch subscriptions.', error: error.message });
    }
});
// DELETE /api/newsletter/:id (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.newsletterSubscription.delete({
            where: { id: req.params.id },
        });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete subscription.', error: error.message });
    }
});
export default router;
//# sourceMappingURL=newsletter.js.map