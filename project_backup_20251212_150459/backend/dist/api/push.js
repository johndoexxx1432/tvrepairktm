import express from "express";
import webpush from "web-push";
import { prisma } from "../db.js";
const router = express.Router();
webpush.setVapidDetails("mailto:tvrepairkathmandu@gmail.com", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
// SAVE subscription
router.post("/subscribe", async (req, res) => {
    const sub = req.body;
    await prisma.pushSubscription.create({
        data: {
            endpoint: sub.endpoint,
            p256dh: sub.keys.p256dh,
            auth: sub.keys.auth,
        }
    });
    res.json({ success: true });
});
export default router;
//# sourceMappingURL=push.js.map