// Push Notifications are disabled in production.
// This stub prevents TypeScript errors and avoids importing web-push.
import { Router } from "express";
const router = Router();
router.post("/subscribe", (_req, res) => {
    return res.status(503).json({ message: "Push notifications are disabled." });
});
router.post("/unsubscribe", (_req, res) => {
    return res.status(503).json({ message: "Push notifications are disabled." });
});
export default router;
//webpush.setVapidDetails(
//"mailto:tvrepairkathmandu@gmail.com",
// process.env.VAPID_PUBLIC!,
// process.env.VAPID_PRIVATE!
//);
//# sourceMappingURL=push.disabled.js.map