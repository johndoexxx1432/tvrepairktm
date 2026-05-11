import { Router } from "express";
import { prisma } from "../db.js";
import { getVapidPublicKey } from "../services/pushService.js";

const router = Router();
const getCurrentUserId = (req: any) => req.user?.id as string | undefined;

router.get("/public-key", (_req, res) => {
  res.json({ publicKey: getVapidPublicKey() });
});

router.post("/subscribe", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const endpoint = req.body?.endpoint;
    const p256dh = req.body?.keys?.p256dh;
    const auth = req.body?.keys?.auth;

    if (!endpoint || !p256dh || !auth) {
      res.status(400).json({ message: "Invalid push subscription" });
      return;
    }

    const subscription = await prisma.pushSubscription.upsert({
      where: { endpoint },
      update: { userId, p256dh, auth },
      create: { userId, endpoint, p256dh, auth },
    });

    res.status(201).json({ ok: true, id: subscription.id });
  } catch (err) {
    console.error("POST /push/subscribe failed:", err);
    res.status(500).json({ message: "Failed to save push subscription" });
  }
});

router.delete("/unsubscribe", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const endpoint = req.body?.endpoint;
    if (!endpoint) {
      res.status(400).json({ message: "Endpoint is required" });
      return;
    }

    const deleted = await prisma.pushSubscription.deleteMany({ where: { userId, endpoint } });
    res.json({ deleted: deleted.count });
  } catch (err) {
    console.error("DELETE /push/unsubscribe failed:", err);
    res.status(500).json({ message: "Failed to remove push subscription" });
  }
});

export default router;
