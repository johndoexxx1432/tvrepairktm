import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import { dirname } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));

import express, { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { promises as fs } from "fs";
import apiRouter from "./api/index.js";
import { PrismaClient } from "@prisma/client";
import errorMiddleware from "./error-middleware.js";
import { sendEmail } from "./services/emailService.js";
import contactRouter from "./api/contact.js";
import { startSocialFeedRefreshJob } from "./services/socialFeedService.js";

dotenv.config();

// Initialize Prisma
const prisma = new PrismaClient();

async function testPrismaConnection() {
  try {
    await prisma.$connect();
    const userCount = await prisma.user.count();
    console.log("Prisma connection successful, user count:", userCount);
  } catch (error: any) {
    console.error("Prisma connection failed:", error.message || error);
  }
}
testPrismaConnection();

const uploadsDir = path.resolve(__dirname, "../uploads/profiles");
fs.mkdir(uploadsDir, { recursive: true }).catch((error) => {
  console.error("Failed to ensure uploads directory:", error);
});

const app = express();
const PORT = process.env.PORT || 3000;
app.set("trust proxy", 1); // IMPORTANT: Fix rate-limit + proxy validation

// -------------------------------------
// 🛡️  SECURITY MIDDLEWARE
// -------------------------------------
// Helmet sets a few HTTP headers to help protect your app
app.use(helmet());

// -------------------------------------
// 🌐 SECURE RATE LIMITING
// -------------------------------------

// Global rate limit (default)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
});
app.use(globalLimiter);

// Stricter protection for login/register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts. Please try again later." },
});
app.use("/api/auth", authLimiter);

// Protection for contact form + password reset + email
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
});
app.use("/api/contact", sensitiveLimiter);
app.use("/api/emails", sensitiveLimiter);

// -------------------------------------
// 🌍 SECURE CORS CONFIGURATION
// -------------------------------------

// ENV example:
// FRONTEND_URL="http://localhost:5173,https://www.rucg.xyz,https://rucg.xyz"
const defaultFrontendOrigins = ["http://localhost:5173", "https://www.rucg.xyz", "https://rucg.xyz"];
const allowedOrigins = (process.env.FRONTEND_URL || defaultFrontendOrigins.join(","))
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin: any, callback: any) => {
    if (!origin) return callback(null, true); // Allow non-browser clients
    if (allowedOrigins.includes(origin)) return callback(null, true);

    const error = new Error(`CORS blocked for origin ${origin}. Allowed origins: ${allowedOrigins.join(", ")}`) as Error & {
      status?: number;
      code?: string;
    };
    error.status = 403;
    error.code = "CORS_ORIGIN_BLOCKED";
    return callback(error);
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// -------------------------------------
// 📜 REQUEST LOGGING
// -------------------------------------
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`Incoming: ${req.method} ${req.url}`);
  next();
});

// -------------------------------------
// 📨 BODY PARSING
// -------------------------------------
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

// Public contact endpoint
app.use("/api/contact", contactRouter);

// Test API
app.get("/api/test", (req: Request, res: Response) => {
  res.json({ message: "Backend is working correctly" });
});

// DIRECT SMTP TEST
app.get("/api/test-email", async (req: Request, res: Response) => {
  try {
    await sendEmail(
      "tvrepairkathmandu@gmail.com",
      "Backend Email Test ✔",
      "<h2>Email Test Successful 🎉</h2><p>Your SMTP is working.</p>",
    );
    res.json({ success: true, message: "Test email sent!" });
  } catch (error: any) {
    console.error("Test email failed:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------
// 🚀 MOUNT ALL API ROUTES
// -------------------------------------
app.use("/api", apiRouter);

// Health check (used by frontend and deployment monitors to verify API reachability)
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    ok: true,
    service: "tv-repair-backend",
    time: new Date().toISOString(),
  });
});

// Explicit API 404 keeps unknown API URLs from falling through to the React app.
app.use("/api", (req: Request, res: Response) => {
  res.status(404).json({ message: "API endpoint not found" });
});

// -------------------------------------
// ❗ ERROR HANDLER
// -------------------------------------
app.use(errorMiddleware);

// -------------------------------------
// 📦 STATIC FILES + BROWSERROUTER FALLBACK (PRODUCTION)
// -------------------------------------
if (process.env.NODE_ENV === "production") {
  const frontendBuildPath = path.resolve(__dirname, "../../frontend/dist");

  app.use(
    express.static(frontendBuildPath, {
      index: false,
      maxAge: "1h",
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    }),
  );

  app.get("*", (req: Request, res: Response, next: NextFunction) => {
    const acceptsHtml = req.accepts("html");
    const isFrontendNavigation =
      req.method === "GET" &&
      acceptsHtml &&
      !req.path.startsWith("/api") &&
      !req.path.startsWith("/uploads");

    if (!isFrontendNavigation) {
      return next();
    }

    const normalizedPath = req.path.replace(/^\/+/, "");
    const prerenderedPath = path.join(
      frontendBuildPath,
      normalizedPath,
      "index.html",
    );

    if (normalizedPath && !normalizedPath.includes("..")) {
      return res.sendFile(prerenderedPath, (error) => {
        if (!error) return;
        res.sendFile(path.join(frontendBuildPath, "index.html"));
      });
    }

    res.sendFile(path.join(frontendBuildPath, "index.html"));
  });
}

// -------------------------------------
// 🚀 START SERVER
// -------------------------------------
startSocialFeedRefreshJob();

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log("Allowed CORS origins:", allowedOrigins);
  console.log("DATABASE_URL:", process.env.DATABASE_URL);
});
