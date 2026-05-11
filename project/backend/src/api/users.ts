import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import type { Request } from "express";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { prisma } from "../db.js";
import { authMiddleware, type AuthRequest } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROFILE_UPLOAD_DIR = path.resolve(__dirname, "../../uploads/profiles");
const MAX_PROFILE_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_PROFILE_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const router = Router();
const ADMIN_EMAIL = "tvrepairkathmandu@gmail.com";

interface ParsedMultipartData {
  fields: Record<string, string>;
  image?: {
    filename: string;
    contentType: string;
    buffer: Buffer;
  };
}

class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function readRawBody(req: Request, maxBytes = MAX_PROFILE_IMAGE_BYTES + 256 * 1024): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let rejected = false;

    req.on("data", (chunk) => {
      if (rejected) return;

      const bufferChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += bufferChunk.length;

      if (totalBytes > maxBytes) {
        rejected = true;
        reject(new HttpError(413, "Profile image is too large. Please choose an image under 3 MB."));
        req.destroy();
        return;
      }

      chunks.push(bufferChunk);
    });

    req.on("end", () => {
      if (!rejected) {
        resolve(Buffer.concat(chunks));
      }
    });

    req.on("error", (err) => {
      if (!rejected) {
        reject(err);
      }
    });
  });
}

function parseMultipartFormData(body: Buffer, boundary: string): ParsedMultipartData {
  const boundaryBuffer = Buffer.from(`--${boundary}`);
  const parsed: ParsedMultipartData = { fields: {} };
  let cursor = 0;

  while (cursor < body.length) {
    const boundaryIndex = body.indexOf(boundaryBuffer, cursor);
    if (boundaryIndex === -1) break;

    let partStart = boundaryIndex + boundaryBuffer.length;
    if (body.subarray(partStart, partStart + 2).toString() === "--") break;
    if (body.subarray(partStart, partStart + 2).toString() === "\r\n") partStart += 2;

    const nextBoundaryIndex = body.indexOf(boundaryBuffer, partStart);
    if (nextBoundaryIndex === -1) break;

    let part = body.subarray(partStart, nextBoundaryIndex);
    if (part.subarray(part.length - 2).toString() === "\r\n") {
      part = part.subarray(0, part.length - 2);
    }

    const headerEndIndex = part.indexOf(Buffer.from("\r\n\r\n"));
    if (headerEndIndex === -1) {
      cursor = nextBoundaryIndex;
      continue;
    }

    const rawHeaders = part.subarray(0, headerEndIndex).toString("utf8");
    const value = part.subarray(headerEndIndex + 4);
    const dispositionLine = rawHeaders
      .split("\r\n")
      .find((line) => line.toLowerCase().startsWith("content-disposition"));

    if (!dispositionLine) {
      cursor = nextBoundaryIndex;
      continue;
    }

    const nameMatch = dispositionLine.match(/name="([^"]+)"/i);
    if (!nameMatch) {
      cursor = nextBoundaryIndex;
      continue;
    }

    const fieldName = nameMatch[1];
    const filenameMatch = dispositionLine.match(/filename="([^"]*)"/i);

    if (!filenameMatch) {
      parsed.fields[fieldName] = value.toString("utf8");
      cursor = nextBoundaryIndex;
      continue;
    }

    const fileName = filenameMatch[1];
    if (fileName && fieldName === "image") {
      const contentTypeLine = rawHeaders
        .split("\r\n")
        .find((line) => line.toLowerCase().startsWith("content-type"));
      const contentType = contentTypeLine?.split(":")[1]?.trim().toLowerCase() || "application/octet-stream";

      parsed.image = {
        filename: fileName,
        contentType,
        buffer: value,
      };
    }

    cursor = nextBoundaryIndex;
  }

  return parsed;
}

function getProfileImageExtension(contentType: string) {
  if (contentType === "image/png") return ".png";
  if (contentType === "image/webp") return ".webp";
  return ".jpg";
}

async function saveProfileImage(file: { filename: string; contentType: string; buffer: Buffer }, req: Request) {
  if (!ALLOWED_PROFILE_IMAGE_MIME_TYPES.has(file.contentType)) {
    throw new HttpError(400, "Profile image must be a JPEG, PNG, or WebP file.");
  }
  if (file.buffer.length > MAX_PROFILE_IMAGE_BYTES) {
    throw new HttpError(413, "Profile image is too large. Please choose an image under 3 MB.");
  }

  const storedFileName = `${Date.now()}-${randomUUID()}${getProfileImageExtension(file.contentType)}`;

  await fs.mkdir(PROFILE_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(PROFILE_UPLOAD_DIR, storedFileName), file.buffer);

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return `${baseUrl}/uploads/profiles/${storedFileName}`;
}

async function readProfileUpdateRequest(req: Request) {
  let phoneFromRequest: string | null | undefined;
  let profileImageUrl: string | null | undefined;
  let nameFromRequest: string | undefined;

  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
    if (!boundary) {
      throw new HttpError(400, "Invalid multipart request boundary.");
    }

    const rawBody = await readRawBody(req);
    const parsedForm = parseMultipartFormData(rawBody, boundary.trim());
    nameFromRequest = parsedForm.fields.name;
    phoneFromRequest = parsedForm.fields.contactNumber ?? parsedForm.fields.phone;

    if (parsedForm.image) {
      profileImageUrl = await saveProfileImage(parsedForm.image, req);
    }
  } else {
    const body = req.body ?? {};
    nameFromRequest = body.name;
    phoneFromRequest = body.contactNumber ?? body.phone;
    profileImageUrl = body.profilePictureUrl ?? body.profileImage;
  }

  return { nameFromRequest, phoneFromRequest, profileImageUrl };
}

function handleProfileUpdateError(res: import("express").Response, e: unknown, fallbackMessage: string) {
  if (e instanceof HttpError) {
    return res.status(e.statusCode).json({ message: e.message });
  }

  const errorMessage = e instanceof Error ? e.message : "Unknown error";
  return res.status(500).json({ message: fallbackMessage, error: errorMessage });
}

function sanitizeUser(user: { password: string | null } & Record<string, unknown>) {
  const { password, ...userToReturn } = user;
  return userToReturn;
}

// Admin: Get all users
router.get("/", requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        name: true,
        contactNumber: true,
        profilePictureUrl: true,
        createdAt: true,
      },
    });
    res.json(users);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to fetch users", error: errorMessage });
  }
});

// Admin: Create a user
router.post("/", requireAdmin, async (req, res) => {
  const { username, email, password, name, role } = req.body;
  if (!username || !email || !password || !name || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { username, email, password: hashedPassword, name, role },
    });
    res.status(201).json(sanitizeUser(newUser));
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to create user", error: errorMessage });
  }
});

// Current User: Update own profile
router.put("/me", authMiddleware, async (req, res) => {
  const { id } = (req as AuthRequest).user;

  try {
    const { nameFromRequest, phoneFromRequest, profileImageUrl } = await readProfileUpdateRequest(req);
    const dataToUpdate: { name?: string; contactNumber?: string | null; profilePictureUrl?: string | null } = {};

    if (nameFromRequest !== undefined) {
      if (typeof nameFromRequest !== "string" || !nameFromRequest.trim()) {
        return res.status(400).json({ message: "Name must be a non-empty string" });
      }
      dataToUpdate.name = nameFromRequest.trim();
    }

    if (phoneFromRequest !== undefined) {
      if (phoneFromRequest !== null && typeof phoneFromRequest !== "string") {
        return res.status(400).json({ message: "Contact number must be a string or null" });
      }
      dataToUpdate.contactNumber = phoneFromRequest;
    }

    if (profileImageUrl !== undefined) {
      dataToUpdate.profilePictureUrl = profileImageUrl;
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return res.status(400).json({ message: "No valid profile fields were provided" });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
    });

    res.json(sanitizeUser(updatedUser));
  } catch (e: unknown) {
    return handleProfileUpdateError(res, e, "Failed to update profile");
  }
});

// Current User: Change password
router.post("/me/change-password", authMiddleware, async (req, res) => {
  const { id } = (req as AuthRequest).user;
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: "Old and new passwords are required" });
  }
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user || !user.password) return res.status(400).json({ message: "User not found or password not set." });

    if (user.email === ADMIN_EMAIL) {
      return res.status(403).json({ message: "Password for this special account cannot be changed here." });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ message: "Incorrect old password." });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id }, data: { password: hashedNewPassword } });
    res.json({ message: "Password updated successfully." });
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to change password", error: errorMessage });
  }
});

// Current User: Update preferences
router.put("/me/preferences", authMiddleware, async (req, res) => {
  const { id } = (req as AuthRequest).user;
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { preferences: req.body },
    });
    res.json(user.preferences);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to update preferences", error: errorMessage });
  }
});

// Get one user profile (self or admin)
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const actor = (req as unknown as AuthRequest).user;

  if (actor.role !== "ADMIN" && actor.id !== id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        name: true,
        contactNumber: true,
        profilePictureUrl: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to fetch user", error: errorMessage });
  }
});

// Update one user profile (self or admin)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const actor = (req as unknown as AuthRequest).user;
  const isAdmin = actor.role === "ADMIN";
  const isSelf = actor.id === id;

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ message: "Forbidden" });
  }

  try {
    const { nameFromRequest, phoneFromRequest, profileImageUrl } = await readProfileUpdateRequest(req);

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (isAdmin && targetUser.email === ADMIN_EMAIL && req.body?.role && req.body.role !== "ADMIN") {
      return res.status(403).json({ message: "Cannot change the role of the primary admin account." });
    }

    const dataToUpdate: {
      contactNumber?: string | null;
      profilePictureUrl?: string | null;
      name?: string;
      role?: UserRole;
      email?: string;
    } = {};

    if (phoneFromRequest !== undefined) {
      if (phoneFromRequest !== null && typeof phoneFromRequest !== "string") {
        return res.status(400).json({ message: "Phone/contactNumber must be a string or null" });
      }
      dataToUpdate.contactNumber = phoneFromRequest;
    }

    if (profileImageUrl !== undefined) {
      if (profileImageUrl !== null && typeof profileImageUrl !== "string") {
        return res.status(400).json({ message: "Profile image must be a string URL/path or null" });
      }
      dataToUpdate.profilePictureUrl = profileImageUrl;
    }

    if (isAdmin || isSelf) {
      if (typeof nameFromRequest === "string" && nameFromRequest.trim()) {
        dataToUpdate.name = nameFromRequest.trim();
      }
    }

    if (isAdmin) {
      if (typeof req.body?.email === "string" && req.body.email.trim()) {
        dataToUpdate.email = req.body.email.trim();
      }
      if (typeof req.body?.role === "string" && req.body.role.trim()) {
        const normalizedRole = req.body.role.trim().toUpperCase();
        if (!Object.values(UserRole).includes(normalizedRole as UserRole)) {
          return res.status(400).json({ message: "Invalid role" });
        }
        dataToUpdate.role = normalizedRole;
      }
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return res.status(400).json({ message: "No valid fields were provided" });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
    });

    res.json(sanitizeUser(updatedUser));
  } catch (e: unknown) {
    return handleProfileUpdateError(res, e, "Failed to update user");
  }
});

// Admin: Delete a user
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const userToDelete = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (userToDelete?.email === ADMIN_EMAIL) {
      return res.status(403).json({ message: "Cannot delete the primary admin account." });
    }
    if ((req as AuthRequest).user.id === req.params.id) {
      return res.status(403).json({ message: "You cannot delete your own account through this panel." });
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to delete user", error: errorMessage });
  }
});

export default router;
