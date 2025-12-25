import { Router } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



import {
  sendRepairRequestEmail,
  sendAdminRepairAlert,
} from "../services/emailService.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";

const getRequestUserContext = async (req: any) => {
  const authHeader = req.headers?.["authorization"] as string | undefined;
  const token = authHeader?.split(" ")[1];

  if (!token) return { isAdmin: false, userId: null };

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id?: string;
      role?: string;
    };

    return {
      isAdmin: decoded.role === "ADMIN",
      userId: decoded.id ?? null,
    };
  } catch (error) {
    console.warn("Failed to decode JWT for repairs list", error);
    return { isAdmin: false, userId: null };
  }
};

// ================================
// GET ALL REPAIR REQUESTS
// ================================

// PUBLIC GET — no middleware!
router.get("/", async (req, res) => {
  try {
    const { isAdmin } = await getRequestUserContext(req);

    const repairs = await prisma.repairRequest.findMany({
      orderBy: { id: "desc" },
    });

    if (isAdmin) {
      res.json(repairs);
      return;
    }

    const sanitizedRepairs = repairs.map((repair) => ({
      id: repair.id,
      userId: repair.userId,
      userName: repair.userName,
      tvType: repair.tvType,
      brand: repair.brand,
      model: repair.model,
      issueDescription: repair.issueDescription,
      status: repair.status,
      submissionDate: repair.submissionDate,
      lastUpdateDate: repair.lastUpdateDate,
      isPublic: repair.isPublic,
    }));

    res.json(sanitizedRepairs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch repairs" });
  }
});



// ================================
// CREATE NEW REPAIR REQUEST
// ================================
router.post("/", async (req, res) => {
  try {
    const { userId, ...requestData } = req.body;

    let finalUserId: string | null = null;

    // ================================
    // Extract JWT user ID if available
    // ================================
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
        finalUserId = decoded.id;
      } catch {
        finalUserId = null;
      }
    }

    // ================================
    // Save repair request
    // ================================
    const preferredPickupTime = new Date(requestData.preferredPickupTime);
    const safePreferredPickupTime = isNaN(preferredPickupTime.getTime())
      ? new Date()
      : preferredPickupTime;

    const newRequest = await prisma.repairRequest.create({
      data: {
        ...requestData,
        issueImageUrls: requestData.issueImageUrls ?? [],
        preferredPickupTime: safePreferredPickupTime,
        userId: finalUserId,
      },
    });

    // ===============================================================
    // 📧 EMAIL NOTIFICATIONS (NON-BLOCKING — server response is instant)
    // ===============================================================

    // Build clean object for emails
    const emailPayload = {
      id: newRequest.id,
      userName: requestData.userName,
      contactNumber: requestData.contactNumber,
      tvType: requestData.tvType,
      brand: requestData.brand,
      model: requestData.model,
      issueDescription: requestData.issueDescription,
    };

    // ========== CUSTOMER EMAIL ==========
    if (requestData.email) {
      sendRepairRequestEmail(requestData.email, emailPayload).catch((err) =>
        console.error("❌ Failed to send repair confirmation email:", err)
      );
    }

    // ========== ADMIN ALERT ==========
    sendAdminRepairAlert(emailPayload).catch((err) =>
      console.error("❌ Failed to send admin repair alert:", err)
    );

    // Response returned immediately (emails continue in background)
    res.status(201).json(newRequest);
  } catch (e: any) {
    console.error("Error creating repair request:", e);
    res
      .status(500)
      .json({ message: "Failed to create repair request", error: e.message });
  }
});

// ================================
// ADMIN: CREATE REPAIR
// ================================
router.post(
  "/admin",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const newRequest = await prisma.repairRequest.create({
        data: {
          ...req.body,
          issueImageUrls: req.body.issueImageUrls ?? [],
        },
      });
      res.status(201).json(newRequest);
    } catch (e: any) {
      res
        .status(500)
        .json({ message: "Failed to create repair request", error: e.message });
    }
  }
);

// ================================
// ADMIN: UPDATE REPAIR
// ================================
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const updatedRequest = await prisma.repairRequest.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json(updatedRequest);
    } catch (e: any) {
      res
        .status(500)
        .json({ message: "Failed to update repair request", error: e.message });
    }
  }
);

// ================================
// ADMIN: DELETE REPAIR
// ================================
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      await prisma.repairRequest.delete({
        where: { id: req.params.id },
      });
      res.status(204).send();
    } catch (e: any) {
      res
        .status(500)
        .json({ message: "Failed to delete repair request", error: e.message });
    }
  }
);

export default router;
