import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

const getCurrentUserId = (req: any) => req.user?.id as string | undefined;
const parsePagination = (query: any) => ({
  take: Math.min(Math.max(Number(query.take || 20), 1), 100),
  skip: Math.max(Number(query.skip || 0), 0),
});

/**
 * GET /api/notifications?take=20&skip=0
 */
router.get("/", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const { take, skip } = parsePagination(req.query);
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
router.get("/unread-count", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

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
router.patch("/:id/read", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const updated = await prisma.notification.updateMany({
      where: { id: req.params.id, userId },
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
router.post("/read", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : [];
    if (!ids.length) {
      res.json({ updated: 0 });
      return;
    }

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

/**
 * POST /api/notifications/read-all
 */
router.post("/read-all", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const updated = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    res.json({ updated: updated.count });
  } catch (err) {
    console.error("POST /notifications/read-all failed:", err);
    res.status(500).json({ message: "Failed to mark all notifications read" });
  }
});

/**
 * DELETE /api/notifications/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const deleted = await prisma.notification.deleteMany({
      where: { id: req.params.id, userId },
    });

    res.json({ deleted: deleted.count });
  } catch (err) {
    console.error("DELETE /notifications/:id failed:", err);
    res.status(500).json({ message: "Failed to delete notification" });
  }
});

export default router;
