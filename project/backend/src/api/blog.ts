import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

// --- Posts ---
router.get('/posts', async (req, res) => {
    try {
        const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(posts);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to fetch posts', error: e.message });
    }
});

router.post('/posts', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const newPost = await prisma.blogPost.create({ data: req.body });
        res.status(201).json(newPost);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to create post', error: e.message });
    }
});

router.put('/posts/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const updatedPost = await prisma.blogPost.update({
            where: { id: req.params.id },
            data: req.body
        });
        res.json(updatedPost);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to update post', error: e.message });
    }
});

router.delete('/posts/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.blogPost.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to delete post', error: e.message });
    }
});

// --- Comments ---
router.get('/posts/:postId/comments', async (req, res) => {
    try {
        const comments = await prisma.blogComment.findMany({
            where: { postId: req.params.postId },
            orderBy: { timestamp: 'asc' }
        });
        res.json(comments);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to fetch comments', error: e.message });
    }
});

router.post('/posts/:postId/comments', async (req, res) => {
    const { content, authorName, authorEmailOrPhone } = req.body;
    const postId = req.params.postId;

    let userId: string | null = null;
    let finalAuthorName = authorName;
    let finalAuthorEmail = authorEmailOrPhone;
    let finalProfilePic = undefined;

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
            const user = await prisma.user.findUnique({ where: { id: decoded.id } });
            if (user) {
                userId = user.id;
                finalAuthorName = user.name || user.username;
                finalAuthorEmail = user.email;
                finalProfilePic = user.profilePictureUrl;
            }
        } catch (err) {
            // Invalid token, proceed as guest.
        }
    }

    if (!content || !finalAuthorName) {
        return res.status(400).json({ message: "Content and author name are required." });
    }

    try {
        const newComment = await prisma.blogComment.create({
            data: {
                content,
                authorName: finalAuthorName,
                authorEmailOrPhone: finalAuthorEmail,
                authorProfilePicUrl: finalProfilePic,
                postId,
                userId, // can be null for guests
                isApproved: true
            }
        });
        res.status(201).json(newComment);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to post comment', error: e.message });
    }
});

router.get('/comments/all', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const comments = await prisma.blogComment.findMany({ orderBy: { timestamp: 'desc' } });
        res.json(comments);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to fetch all comments', error: e.message });
    }
});

router.put('/comments/:id/reply', authMiddleware, adminMiddleware, async (req, res) => {
    const { reply } = req.body;
    try {
        const updated = await prisma.blogComment.update({
            where: { id: req.params.id },
            data: { adminReply: reply, replyTimestamp: new Date() }
        });
        res.json(updated);
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to reply to comment', error: e.message });
    }
});

router.delete('/comments/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.blogComment.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (e: any) {
        res.status(500).json({ message: 'Failed to delete comment', error: e.message });
    }
});

export default router;
