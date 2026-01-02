import { Router } from "express";
import { prisma } from "../db.js";
import { authMiddleware, type AuthRequest } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";
import { sendBulkEmail } from "../services/emailService.js";

const router = Router();

// GET /api/emails (Admin only) - Fetch all campaigns
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const campaigns = await prisma.emailCampaign.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(campaigns);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to fetch email campaigns", error: errorMessage });
    }
});

// POST /api/emails/send (Admin only) - "Send" a new campaign
router.post("/send", authMiddleware, adminMiddleware, async (req, res) => {
    const { subject, body } = req.body;
    if (!subject || !body) {
        return res.status(400).json({ message: "Subject and body are required." });
    }

    try {
        const activeSubscribers = await prisma.newsletterSubscription.findMany({
            where: { isActive: true },
        });
        const recipientCount = activeSubscribers.length;
        const recipientEmails = activeSubscribers.map((sub: { email: string }) => sub.email);
        // Create the campaign record in the database first
        const campaign = await prisma.emailCampaign.create({
            data: {
                subject,
                body,
                status: "Sent",
                sentAt: new Date(),
                recipientCount,
            },
        });
        
        // Log this important admin activity
        const { id: userId, email: userEmail } = (req as AuthRequest).user;
        await prisma.activityLogEntry.create({
            data: {
                userId,
                userEmail,
                actionType: "EMAIL_CAMPAIGN_SEND",
                description: `Sent email campaign: "${subject}" to ${recipientCount} subscribers.`,
                targetId: campaign.id,
            }
        });

        // Respond to the admin immediately
        res.status(201).json(campaign);
        
        // Send emails in the background (fire and forget)
        if (recipientEmails.length > 0) {
            sendBulkEmail(recipientEmails, subject, body);
        }

    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to send campaign", error: errorMessage });
    }
});

// DELETE /api/emails/:id (Admin only) - Delete a campaign
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.emailCampaign.delete({
            where: { id: req.params.id },
        });
        res.status(204).send();
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to delete email campaign", error: errorMessage });
    }
});

export default router;
