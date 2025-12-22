import { authMiddleware, type AuthRequest } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";
import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../db.js";
import { logToFile } from "./logToFile.js";
import { sendEmail, sendPasswordResetEmail } from "../services/emailService.js";

// Helper to hash reset tokens
const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";
const FRONTEND_URL = process.env.FRONTEND_URL?.split(",")[0] || "https://rucg.xyz";
const ADMIN_EMAIL = "tvrepairkathmandu@gmail.com";

// Log router initialization
logToFile("Auth router initialized");


router.get("/me", authMiddleware, async (req, res) => {
  try {
    const { user } = req as AuthRequest;

    if (!user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        name: true,
        contactNumber: true,
        profilePictureUrl: true,
      },
    });

    res.json(dbUser);
  } catch (e: any) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { id } = (req as AuthRequest).user;
    const { name, contactNumber, profilePictureUrl } = req.body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (contactNumber !== undefined) updateData.contactNumber = contactNumber;
    if (profilePictureUrl !== undefined)
      updateData.profilePictureUrl = profilePictureUrl;

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ message: "No profile changes provided" });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    const { password: _, ...safeUser } = updatedUser;
    res.json(safeUser);
  } catch (e: any) {
    res
      .status(500)
      .json({ message: "Failed to update profile", error: e.message });
  }
});

router.put("/password", authMiddleware, async (req, res) => {
  const { id } = (req as AuthRequest).user;
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    res
      .status(400)
      .json({ message: "Old and new passwords are required" });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user || !user.password) {
      res
        .status(400)
        .json({ message: "User not found or password not set." });
      return;
    }

    if (user.email === ADMIN_EMAIL) {
      res.status(403).json({
        message: "Password for this special account cannot be changed here.",
      });
      return;
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      res.status(401).json({ message: "Incorrect old password." });
      return;
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });

    res.json({ message: "Password updated successfully." });
  } catch (e: any) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({
      message: "Failed to change password",
      error: errorMessage,
    });
  }
});



// ------------------------------------------
// ✔ TEST DB
// ------------------------------------------
router.get("/test-db", async (req: Request, res: Response) => {
  await logToFile("Test DB endpoint called");
  try {
    await prisma.$connect();
    const userCount = await prisma.user.count();
    await logToFile(`Database test successful: userCount=${userCount}`);
    res.json({ message: "Database connection successful", userCount });
  } catch (error: any) {
    await logToFile(`Database test error: ${error.message}`);
    res.status(500).json({ message: "Database connection failed", error: error.message });
  }
});

// ------------------------------------------
// ✔ LOGIN
// ------------------------------------------
router.post("/login", async (req: Request, res: Response) => {
  const contentType = req.get("Content-Type");
  await logToFile(`Login attempt: ${JSON.stringify(req.body)}`);

  if (contentType !== "application/json") {
    return res.status(400).json({ message: "Content-Type must be application/json" });
  }

  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });

  try {
    const user = await prisma.user.findFirst({
      where: { OR: [{ email }, { username: email }] },
    });

    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const { password: _, ...safeUser } = user;

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ------------------------------------------
// ✔ REGISTER
// ------------------------------------------
router.post("/register", async (req: Request, res: Response) => {
  const contentType = req.get("Content-Type");
  if (contentType !== "application/json") {
    return res.status(400).json({ message: "Content-Type must be application/json" });
  }

  const { username, name, email, password, contactNumber, profilePictureUrl } = req.body;

  if (!username || !name || !email || !password) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const exists = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (exists) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const isAdmin = email === ADMIN_EMAIL;

    const user = await prisma.user.create({
      data: {
        username,
        name,
        email,
        password: hashed,
        contactNumber,
        profilePictureUrl,
        role: isAdmin ? "ADMIN" : "USER",
      },
    });

    const { password: _, ...safeUser } = user;

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({
      message: "Server error during registration",
      error: error.message,
    });
  }
});

// ======================================================
// 🔐 FORGOT PASSWORD (secure, token hashed in DB)
// ======================================================
router.post("/forgot-password", async (req: Request, res: Response) => {
  const { email } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // Do NOT reveal whether the email exists
    if (!user) {
      return res.json({
        message: "If an account exists with that email, a reset link has been sent.",
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: hashedToken,
        passwordResetExpires: expires,
      },
    });

    await sendPasswordResetEmail(email, rawToken);

    return res.json({
      message: "If an account exists with that email, a reset link has been sent.",
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
});

// ======================================================
// 🔐 RESET PASSWORD
// ======================================================
router.post("/reset-password", async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: "Token and new password required" });
  }

  try {
    const hashedToken = hashToken(token);

    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: hashedToken,
        passwordResetExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashed,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });

    res.json({ message: "Password reset successful" });
  } catch (error: any) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
