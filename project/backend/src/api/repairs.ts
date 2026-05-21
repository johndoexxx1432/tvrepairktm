import { Router } from "express";
import { Prisma, TVType, RepairStatus, PaymentStatus } from "@prisma/client";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";
import { z } from "zod";
import {
  notifyRepairStatusChanged,
  notifyRepairSubmitted,
} from "../services/notificationService.js";

import {
  sendRepairRequestEmail,
  sendAdminRepairAlert,
  sendRepairStatusUpdateEmail,
} from "../services/emailService.js";
import { sendWhatsAppMessage } from "../services/whatsappService.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";
const getFrontendOrigin = () =>
  process.env.FRONTEND_URL?.split(",")[0]?.trim() || "http://localhost:5173";

const optionalDateSchema = z.preprocess(
  (val) =>
    val instanceof Date || (typeof val === "string" && val.trim())
      ? val
      : undefined,
  z.coerce.date().optional(),
);

const nullableDateSchema = z.preprocess((val) => {
  if (val === null) return null;
  if (val instanceof Date || (typeof val === "string" && val.trim())) {
    return val;
  }
  return undefined;
}, z.coerce.date().nullable().optional());

const repairRequestSchema = z
  .object({
    userName: z.string().trim().min(1),
    customerEmail: z
      .string()
      .trim()
      .email()
      .or(z.literal(""))
      .optional()
      .transform((value: string | undefined) =>
        value === "" ? undefined : value,
      ),
    tvType: z.nativeEnum(TVType),
    brand: z.string().trim().min(1),
    model: z.string().trim().optional(),
    issueDescription: z.string().trim().min(1),
    issueImageUrls: z.array(z.string().url()).default([]),
    preferredPickupTime: optionalDateSchema,
    pickupAddress: z.string().trim().optional().default(""),
    pickupCoordinates: z
      .object({
        latitude: z.coerce.number(),
        longitude: z.coerce.number(),
      })
      .optional(),
    contactNumber: z.string().trim().min(1),
    notificationPreference: z.enum(["email", "whatsapp"]).default("whatsapp"),
    notifyOnUpdates: z.coerce.boolean().default(true),
    deliveryOption: z.enum(["pickup", "delivery-requested"]),
    deliveryCharge: z.coerce.number().optional(),
    isPublic: z.boolean().optional(),
    customerFeedback: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryOption === "delivery-requested" && !data.pickupAddress.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pickupAddress"],
        message: "Pickup address is required for pickup/home service.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    pickupAddress: data.pickupAddress.trim() || "Customer will bring TV to shop",
    pickupCoordinates: data.deliveryOption === "pickup" ? undefined : data.pickupCoordinates,
    preferredPickupTime:
      data.deliveryOption === "pickup" ? undefined : data.preferredPickupTime,
  }));

const adminRepairCreateSchema = z.object({
  userId: z.string().optional().nullable(),
  ticketNo: z.string().trim().min(1).optional(),
  userName: z.string().min(1),
  customerEmail: z
    .string()
    .email()
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((value) => (value ? value : null))
    .optional(),
  tvType: z.nativeEnum(TVType).default(TVType.OTHER),
  brand: z.string().min(1),
  model: z.string().optional().nullable(),
  issueDescription: z.string().min(1),
  issueImageUrls: z.array(z.string().url()).default([]),
  preferredPickupTime: nullableDateSchema,
  pickupAddress: z.string().optional().default("Customer will bring TV to shop"),
  contactNumber: z.string().min(1),
  status: z.nativeEnum(RepairStatus).default(RepairStatus.SUBMITTED),
  estimatedCost: z.coerce.number().optional().nullable(),
  actualCost: z.coerce.number().optional().nullable(),
  paidAmount: z.coerce.number().optional().nullable(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional().nullable(),
  adminNotes: z.string().optional().nullable(),
  internalNotes: z.string().optional().nullable(),
  deliveryOption: z.enum(["pickup", "delivery-requested"]).default("pickup"),
  deliveryCharge: z.coerce.number().optional().nullable(),
  isPublic: z.coerce.boolean().default(false),
});

const adminRepairUpdateSchema = adminRepairCreateSchema.partial();

const normalizeFinancialFields = (data: Record<string, any>) => {
  const actualCost =
    data.actualCost === undefined ? undefined : (data.actualCost ?? null);
  const paidAmount =
    data.paidAmount === undefined ? undefined : (data.paidAmount ?? null);

  const next: Record<string, any> = {
    ...data,
    userId: data.userId || null,
    customerEmail: data.customerEmail || null,
    model: data.model || null,
    adminNotes: data.adminNotes || null,
    internalNotes: data.internalNotes || null,
    estimatedCost: data.estimatedCost ?? null,
    actualCost,
    paidAmount,
    ...(Object.prototype.hasOwnProperty.call(data, "preferredPickupTime")
      ? {
          preferredPickupTime: data.preferredPickupTime
            ? new Date(data.preferredPickupTime)
            : null,
        }
      : {}),
  };

  if (actualCost !== undefined || paidAmount !== undefined) {
    const safeActual = (actualCost ?? 0) as number;
    const safePaid = (paidAmount ?? 0) as number;
    const balanceAmount =
      actualCost === null ? null : Math.max(safeActual - safePaid, 0);
    const paymentStatus =
      safePaid <= 0
        ? PaymentStatus.UNPAID
        : actualCost !== null && safePaid >= safeActual
          ? PaymentStatus.PAID
          : PaymentStatus.PARTIAL;
    next.balanceAmount = balanceAmount;
    next.paymentStatus = data.paymentStatus ?? paymentStatus;
  }

  return next;
};

const isSchemaOutOfDateError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  (error.code === "P2021" || error.code === "P2022");

const schemaOutOfDateResponse = {
  message:
    "Database schema is out of date. Run `npx prisma migrate deploy` on the backend before retrying.",
  code: "DB_SCHEMA_OUTDATED",
};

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
      ticketNo: repair.ticketNo,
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
    console.error("Failed to fetch repairs list", err);

    // If the database is temporarily unavailable, return a harmless empty
    // array so the public UI keeps working instead of spamming 500 errors.
    res.setHeader("X-RUC-Error", "repairs-unavailable");
    res.status(200).json([]);
  }
});

router.get(
  "/admin/export",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const query = String(req.query.query || "").toLowerCase();
      const status = String(req.query.status || "");
      const startDate = req.query.startDate
        ? new Date(String(req.query.startDate))
        : null;
      const endDate = req.query.endDate
        ? new Date(String(req.query.endDate))
        : null;

      const where: Prisma.RepairRequestWhereInput = {
        ...(status ? { status: status as RepairStatus } : {}),
        ...(startDate || endDate
          ? {
              submissionDate: {
                ...(startDate ? { gte: startDate } : {}),
                ...(endDate ? { lte: endDate } : {}),
              },
            }
          : {}),
        ...(query
          ? {
              OR: [
                { id: { contains: query } },
                { ticketNo: { contains: query } },
                { userName: { contains: query } },
                { contactNumber: { contains: query } },
                { pickupAddress: { contains: query } },
                { issueDescription: { contains: query } },
                { brand: { contains: query } },
                { model: { contains: query } },
              ],
            }
          : {}),
      };

      const repairs = await prisma.repairRequest.findMany({
        where,
        orderBy: { submissionDate: "desc" },
      });

      res.json(repairs);
    } catch (error: any) {
      res.status(500).json({
        message: "Failed to prepare export data",
        error: error.message,
      });
    }
  },
);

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
    const parsedResult = repairRequestSchema.safeParse(requestData);

    if (!parsedResult.success) {
      res.status(400).json({
        message: "Invalid repair request data",
        errors: parsedResult.error.flatten().fieldErrors,
      });
      return;
    }

    const {
      preferredPickupTime,
      notifyOnUpdates,
      notificationPreference,
      issueImageUrls,
      ...sanitizedData
    } = parsedResult.data;

    const safePreferredPickupTime = preferredPickupTime ?? null;
    const safeNotificationPreference = notificationPreference ?? "whatsapp";
    const safeNotifyOnUpdates = notifyOnUpdates ?? true;
    const safeIssueImages = issueImageUrls ?? [];
    const newRequest = await prisma.repairRequest.create({
      data: {
        ...sanitizedData,
        issueImageUrls: safeIssueImages,
        preferredPickupTime: safePreferredPickupTime,
        notificationPreference: safeNotificationPreference,
        notifyOnUpdates: safeNotifyOnUpdates,
        userId: finalUserId,
      },
    });

    // ================================
    // 🎟️ Generate ticket number (if missing)
    // ================================
    let ticketNo = newRequest.ticketNo;
    if (!ticketNo) {
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      ticketNo = `TVKTM-${datePart}-${newRequest.id.slice(-6).toUpperCase()}`;

      await prisma.repairRequest.update({
        where: { id: newRequest.id },
        data: { ticketNo },
      });
    }

    // ================================
    // 🧭 Create initial status history (non-blocking)
    // ================================
    prisma.repairStatusHistory
      .create({
        data: {
          repairId: newRequest.id,
          fromStatus: null,
          toStatus: "SUBMITTED",
          note: "Repair request submitted",
        },
      })
      .catch((err) => {
        console.error("❌ Failed to create repair status history:", err);
      });

    // ================================
    // 🔔 Persist bell notifications (non-blocking)
    // ================================
    notifyRepairSubmitted({
      id: newRequest.id,
      ticketNo,
      userId: safeNotifyOnUpdates ? finalUserId : null,
      assignedToId: newRequest.assignedToId,
      userName: newRequest.userName,
      brand: newRequest.brand,
      model: newRequest.model,
    }).catch((err) => {
      console.error(
        "❌ Failed to create repair submission notifications:",
        err,
      );
    });

    // ===============================================================
    // 📧 EMAIL NOTIFICATIONS (NON-BLOCKING — server response is instant)
    // ===============================================================

    // Build clean object for emails
    const emailPayload = {
      id: newRequest.id,
      userName: sanitizedData.userName,
      contactNumber: sanitizedData.contactNumber,
      tvType: sanitizedData.tvType,
      brand: sanitizedData.brand,
      model: sanitizedData.model,
      issueDescription: sanitizedData.issueDescription,
    };

    // ========== CUSTOMER EMAIL ==========
    const userPrefersWhatsApp = safeNotificationPreference === "whatsapp";

    if (!userPrefersWhatsApp && sanitizedData.customerEmail) {
      sendRepairRequestEmail(sanitizedData.customerEmail, emailPayload).catch(
        (err) =>
          console.error("❌ Failed to send repair confirmation email:", err),
      );
    }

    if (userPrefersWhatsApp && sanitizedData.contactNumber) {
      const trackLink = `${getFrontendOrigin()}/track`;
      sendWhatsAppMessage(
        sanitizedData.contactNumber,
        `Hi ${sanitizedData.userName}, we received your repair request for ${sanitizedData.brand}. You can track it here: ${trackLink}`,
        trackLink,
      ).catch((err) =>
        console.error("❌ Failed to send WhatsApp confirmation:", err),
      );
    }

    // ========== ADMIN ALERT ==========
    sendAdminRepairAlert(emailPayload).catch((err) =>
      console.error("❌ Failed to send admin repair alert:", err),
    );

    const adminDashboardLink = `${getFrontendOrigin()}/admin?tab=repairs`;
    const adminWhatsappNumber = process.env.ADMIN_WHATSAPP_NUMBER;

    if (adminWhatsappNumber) {
      sendWhatsAppMessage(
        adminWhatsappNumber,
        `New repair from ${requestData.userName} (${requestData.contactNumber}). Issue: ${requestData.issueDescription}`,
        adminDashboardLink,
      ).catch((err) =>
        console.error("❌ Failed to send admin WhatsApp alert:", err),
      );
    }

    // Response returned immediately (emails continue in background)
    res.status(201).json(newRequest);
  } catch (e: any) {
    console.error("Error creating repair request:", e);
    if (e instanceof Prisma.PrismaClientInitializationError) {
      res.status(503).json({
        message: "Database is unavailable. Please try again in a moment.",
      });
      return;
    }
    if (e instanceof Prisma.PrismaClientValidationError) {
      res.status(400).json({
        message: "Invalid repair request data",
        error: e.message,
      });
      return;
    }

    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (isSchemaOutOfDateError(e)) {
        res.status(500).json(schemaOutOfDateResponse);
        return;
      }
      res.status(400).json({
        message: "Unable to save repair request",
        error: e.message,
        code: e.code,
      });
      return;
    }
    res
      .status(500)
      .json({ message: "Failed to create repair request", error: e.message });
  }
});

// ================================
// ADMIN: CREATE REPAIR
// ================================
router.post("/admin", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const parsed = adminRepairCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Invalid admin repair record data",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const preparedData = normalizeFinancialFields(parsed.data);
    const newRequest = await prisma.repairRequest.create({
      data: {
        ...preparedData,
        preferredPickupTime: preparedData.preferredPickupTime ?? null,
        issueImageUrls: preparedData.issueImageUrls ?? [],
      } as any,
    });
    if (!newRequest.ticketNo) {
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const ticketNo = `TVKTM-${datePart}-${newRequest.id.slice(-6).toUpperCase()}`;
      await prisma.repairRequest.update({
        where: { id: newRequest.id },
        data: { ticketNo },
      });
    }
    res.status(201).json(newRequest);
  } catch (e: any) {
    if (isSchemaOutOfDateError(e)) {
      res.status(500).json(schemaOutOfDateResponse);
      return;
    }
    res
      .status(500)
      .json({ message: "Failed to create repair request", error: e.message });
  }
});

// ================================
// ADMIN: UPDATE REPAIR
// ================================
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const parsed = adminRepairUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Invalid admin repair update data",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const existingRequest = await prisma.repairRequest.findUnique({
      where: { id: req.params.id },
    });
    const preparedData = normalizeFinancialFields(parsed.data);
    const updatedRequest = (await prisma.repairRequest.update({
      where: { id: req.params.id },
      data: preparedData as any,
    })) as any;

    const enrichedUpdatedRequest = {
      ...updatedRequest,
      notificationPreference:
        updatedRequest.notificationPreference ?? "whatsapp",
      notifyOnUpdates: updatedRequest.notifyOnUpdates ?? true,
      customerEmail: updatedRequest.customerEmail ?? null,
      adminNotes: updatedRequest.adminNotes ?? null,
    };
    const shouldNotifyUser =
      enrichedUpdatedRequest.notifyOnUpdates !== false &&
      (enrichedUpdatedRequest.notificationPreference || "whatsapp");

    if (existingRequest && shouldNotifyUser) {
      const statusChanged = existingRequest.status !== updatedRequest.status;
      const notesChanged =
        parsed.data.adminNotes &&
        parsed.data.adminNotes !== existingRequest.adminNotes;

      if (statusChanged && enrichedUpdatedRequest.userId) {
        notifyRepairStatusChanged(
          {
            id: enrichedUpdatedRequest.id,
            ticketNo: enrichedUpdatedRequest.ticketNo,
            userId: enrichedUpdatedRequest.userId,
            assignedToId: enrichedUpdatedRequest.assignedToId,
            userName: enrichedUpdatedRequest.userName,
            brand: enrichedUpdatedRequest.brand,
            model: enrichedUpdatedRequest.model,
            status: enrichedUpdatedRequest.status,
          },
          existingRequest.status,
        ).catch((err) => {
          console.error("❌ Failed to notify customer for status update:", err);
        });
      }

      if (statusChanged || notesChanged) {
        const userPrefersWhatsApp =
          enrichedUpdatedRequest.notificationPreference === "whatsapp";
        const trackLink = `${getFrontendOrigin()}/track`;

        if (userPrefersWhatsApp && enrichedUpdatedRequest.contactNumber) {
          sendWhatsAppMessage(
            enrichedUpdatedRequest.contactNumber,
            `Hi ${enrichedUpdatedRequest.userName}, your repair is now '${enrichedUpdatedRequest.status}'. ${enrichedUpdatedRequest.adminNotes || ""}`,
            trackLink,
          ).catch((err) =>
            console.error("❌ Failed to send WhatsApp status update:", err),
          );
        } else if (enrichedUpdatedRequest.customerEmail) {
          sendRepairStatusUpdateEmail(enrichedUpdatedRequest.customerEmail, {
            userName: enrichedUpdatedRequest.userName,
            status: enrichedUpdatedRequest.status,
            adminNotes: enrichedUpdatedRequest.adminNotes || undefined,
            brand: enrichedUpdatedRequest.brand,
            model: enrichedUpdatedRequest.model || undefined,
            id: enrichedUpdatedRequest.id,
          }).catch((err) =>
            console.error("❌ Failed to send status email:", err),
          );
        }
      }
    }
    res.json(updatedRequest);
  } catch (e: any) {
    if (isSchemaOutOfDateError(e)) {
      res.status(500).json(schemaOutOfDateResponse);
      return;
    }
    res
      .status(500)
      .json({ message: "Failed to update repair request", error: e.message });
  }
});

router.patch("/:id/admin-viewed", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await prisma.repairRequest.update({
      where: { id: req.params.id },
      data: { adminViewedAt: new Date() } as any,
    });
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ message: "Failed to mark repair as viewed", error: e.message });
  }
});

// ================================
// ADMIN: DELETE REPAIR
// ================================
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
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
});

export default router;
