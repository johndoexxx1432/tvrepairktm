import { Router } from "express";
import { prisma } from "../db.js";
import { sendAdminContactAlert, sendContactConfirmation } from "../services/emailService.js";
const router = Router();
/**
 * POST /api/contact
 * Save contact message + notify admin + notify user
 */
router.post("/", async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: "Name, email, and message are required." });
        }
        // Save the message in DB
        const saved = await prisma.contactMessage.create({
            data: { name, email, phone: phone || null, message },
        });
        // Notify admin
        await sendAdminContactAlert({ name, email, phone, message });
        // Send confirmation to user
        await sendContactConfirmation(email, name);
        return res.status(201).json({
            success: true,
            message: "Message submitted successfully.",
            data: saved,
        });
    }
    catch (e) {
        console.error("Error creating contact message:", e);
        res.status(500).json({
            success: false,
            message: "Failed to submit contact message.",
            error: e.message,
        });
    }
});
/**
 * GET /api/contact
 * Fetch all messages
 */
router.get("/", async (req, res) => {
    try {
        const messages = await prisma.contactMessage.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(messages);
    }
    catch (e) {
        res.status(500).json({
            message: "Failed to fetch contact messages",
            error: e.message,
        });
    }
});
export default router;
//# sourceMappingURL=contact.js.map