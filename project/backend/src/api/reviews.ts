import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

// GET all reviews (public)
router.get('/', async (req, res) => {
    try {
        const reviews = await prisma.review.findMany({ orderBy: { timestamp: 'desc' } });
        res.json(reviews);
    } catch (e: any) { res.status(500).json({ message: 'Failed to fetch reviews', error: e.message }); }
});

// POST a new review (public)
router.post('/', async (req, res) => {
    try {
        const { userId, ...reviewData } = req.body;
        let finalUserId: string | null = null;

        // Securely determine user ID from token if present
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            try {
                const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
                finalUserId = decoded.id; // Trust the token
            } catch (err) {
                finalUserId = null; // Invalid token, treat as guest
            }
        }

        const newReview = await prisma.review.create({
            data: { ...reviewData, userId: finalUserId, isApproved: true }
        });
        res.status(201).json(newReview);
    } catch (e: any) { res.status(500).json({ message: 'Failed to submit review', error: e.message }); }
});

// Admin: Delete a review
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.review.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (e: any) { res.status(500).json({ message: 'Failed to delete review', error: e.message }); }
});

export default router;
