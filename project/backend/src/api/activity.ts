import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware, type AuthRequest } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";


const router = Router();

// GET all activity logs (admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const logs = await prisma.activityLogEntry.findMany({
            orderBy: { timestamp: 'desc' },
            take: 200, // Limit to recent 200 logs
        });
        res.json(logs);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to fetch activity logs', error: e.message });
    }
});

// POST a new activity log (any authenticated user)
router.post('/', authMiddleware, async (req, res) => {
    const { id: userId, email } = (req as unknown as AuthRequest).user;
    const { actionType, description, targetId, details } = req.body;
    try {
        const newLog = await prisma.activityLogEntry.create({
            data: {
                userId,
                userEmail: email,
                actionType,
                description,
                targetId,
                details,
            }
        });
        res.status(201).json(newLog);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to create activity log', error: e.message });
    }
});

export default router;
