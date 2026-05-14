import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";
import { Router, Request, Response, type RequestHandler } from "express";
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
const FRONTEND_URL =
  process.env.FRONTEND_URL?.split(",")[0]?.trim() || "http://localhost:5173";
const ADMIN_EMAIL = "tvrepairkathmandu@gmail.com";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

const sanitizeUsername = (raw: string) =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20) || "user";

const buildUniqueUsername = async (email: string, name?: string) => {
  const emailPrefix = email.split("@")[0] || "user";
  const namePrefix = name?.trim() || "";
  const base = sanitizeUsername(namePrefix || emailPrefix);

  for (let index = 0; index < 100; index += 1) {
    const suffix = index === 0 ? "" : `_${Math.floor(Math.random() * 10000)}`;
    const candidate = `${base}${suffix}`.slice(0, 30);

    const existing = await prisma.user.findUnique({
      where: { username: candidate },
    });
    if (!existing) return candidate;
  }

  return `${base}_${Date.now().toString().slice(-6)}`.slice(0, 30);
};

// Log router initialization
logToFile("Auth router initialized");

// Ensure callers send JSON bodies and the correct content type.
const requireJsonBody: RequestHandler = (req, res, next) => {
  if (!req.is("application/json")) {
    return res
      .status(400)
      .json({ message: "Content-Type must be application/json" });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res
      .status(400)
      .json({ message: "Request body must be a valid JSON object" });
  }

  return next();
};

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
    res
      .status(500)
      .json({ message: "Database connection failed", error: error.message });
  }
});

// ------------------------------------------
// ✔ LOGIN
// ------------------------------------------
router.post("/login", requireJsonBody, async (req: Request, res: Response) => {
  const { email, password } = req.body;
  await logToFile(`Login attempt for email/username: ${email ?? "unknown"}`);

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
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post(
  "/social/google",
  requireJsonBody,
  async (req: Request, res: Response) => {
    const idToken = req.body?.token;

    if (!idToken || typeof idToken !== "string") {
      return res
        .status(400)
        .json({ message: "Google identity token is required." });
    }

    if (!GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        message: "Google sign-in is not configured on the server.",
      });
    }

    try {
      const verifyResponse = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      );

      if (!verifyResponse.ok) {
        return res
          .status(401)
          .json({ message: "Invalid Google identity token." });
      }

      const payload = (await verifyResponse.json()) as {
        aud?: string;
        email?: string;
        email_verified?: string;
        name?: string;
        picture?: string;
      };

      if (payload.aud !== GOOGLE_CLIENT_ID) {
        return res
          .status(401)
          .json({ message: "Google token audience mismatch." });
      }

      if (!payload?.email) {
        return res
          .status(400)
          .json({ message: "Google account email is unavailable." });
      }

      if (payload.email_verified !== "true") {
        return res
          .status(400)
          .json({ message: "Google account email is not verified." });
      }

      let user = await prisma.user.findUnique({
        where: { email: payload.email },
      });

      if (!user) {
        const username = await buildUniqueUsername(payload.email, payload.name);
        const isAdmin = payload.email === ADMIN_EMAIL;

        user = await prisma.user.create({
          data: {
            email: payload.email,
            username,
            name: payload.name || username,
            profilePictureUrl: payload.picture,
            socialProvider: "google",
            isVerified: true,
            role: isAdmin ? "ADMIN" : "USER",
          },
        });
      } else {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            name: payload.name || user.name,
            profilePictureUrl: payload.picture || user.profilePictureUrl,
            socialProvider: "google",
            isVerified: true,
          },
        });
      }

      const { password: _, ...safeUser } = user;

      const token = jwt.sign(
        {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: "1d" },
      );

      return res.json({ token, user: safeUser });
    } catch (error: any) {
      return res.status(401).json({
        message: "Unable to authenticate with Google.",
        error: error?.message,
      });
    }
  },
);

// ------------------------------------------
// ✔ REGISTER
// ------------------------------------------
router.post(
  "/register",
  requireJsonBody,
  async (req: Request, res: Response) => {
    const {
      username,
      name,
      email,
      password,
      contactNumber,
      profilePictureUrl,
    } = req.body;

    if (!username || !name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    try {
      const exists = await prisma.user.findFirst({
        where: { OR: [{ email }, { username }] },
      });

      if (exists)
        return res.status(400).json({ message: "User already exists" });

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
        {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: "1d" },
      );

      res.status(201).json({ token, user: safeUser });
    } catch (error: any) {
      res.status(500).json({
        message: "Server error during registration",
        error: error.message,
      });
    }
  },
);

// ======================================================
// 🔐 FORGOT PASSWORD (secure, token hashed in DB)
// ======================================================
router.post(
  "/forgot-password",
  requireJsonBody,
  async (req: Request, res: Response) => {
    const { email } = req.body;

    try {
      const user = await prisma.user.findUnique({ where: { email } });

      // Do NOT reveal whether the email exists
      if (!user) {
        return res.json({
          message:
            "If an account exists with that email, a reset link has been sent.",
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
        message:
          "If an account exists with that email, a reset link has been sent.",
      });
    } catch (error: any) {
      console.error("Forgot password error:", error);
      return res.status(500).json({ message: "Something went wrong." });
    }
  },
);

// ======================================================
// 🔐 RESET PASSWORD
// ======================================================
router.post(
  "/reset-password",
  requireJsonBody,
  async (req: Request, res: Response) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res
        .status(400)
        .json({ message: "Token and new password required" });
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
  },
);

export default router;
