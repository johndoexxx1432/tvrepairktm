import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/authMiddleware.js";


const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/notifications
 * Query: ?take=30&skip=0
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user?.id as string;
    const take = Math.min(Number(req.query.take || 30), 100);
    const skip = Math.max(Number(req.query.skip || 0), 0);

    const items = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take,
      skip,
    });

    res.json(items);
  } catch (err) {
    console.error("GET /notifications failed:", err);
    res.status(500).json({ message: "Failed to load notifications" });
  }
});

/**
 * GET /api/notifications/unread-count
 */
router.get("/unread-count", authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user?.id as string;
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    res.json({ count });
  } catch (err) {
    console.error("GET /notifications/unread-count failed:", err);
    res.status(500).json({ message: "Failed to load unread count" });
  }
});

/**
 * PATCH /api/notifications/:id/read
 */
router.patch("/:id/read", authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user?.id as string;
    const id = req.params.id;

    const updated = await prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });

    res.json({ updated: updated.count });
  } catch (err) {
    console.error("PATCH /notifications/:id/read failed:", err);
    res.status(500).json({ message: "Failed to mark notification read" });
  }
});

/**
 * POST /api/notifications/read
 * Body: { ids: string[] }
 */
router.post("/read", authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user?.id as string;
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : [];

    if (!ids.length) return res.json({ updated: 0 });

    const updated = await prisma.notification.updateMany({
      where: { userId, id: { in: ids } },
      data: { isRead: true },
    });

    res.json({ updated: updated.count });
  } catch (err) {
    console.error("POST /notifications/read failed:", err);
    res.status(500).json({ message: "Failed to mark notifications read" });
  }
});

export default router;
