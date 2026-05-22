import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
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

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    try {
      await fs.mkdir(PROFILE_UPLOAD_DIR, { recursive: true });
      cb(null, PROFILE_UPLOAD_DIR);
    } catch (error) {
      cb(error as Error, PROFILE_UPLOAD_DIR);
    }
  },
  filename: (_req, file, cb) => {
    const extension = file.mimetype === "image/png" ? "png" : file.mimetype === "image/webp" ? "webp" : "jpg";
    cb(null, `${Date.now()}-${randomUUID()}.${extension}`);
  },
});

const uploadProfileImage = multer({
  storage,
  limits: { fileSize: MAX_PROFILE_IMAGE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_PROFILE_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new Error("Image must be JPG, PNG, or WebP"));
      return;
    }
    cb(null, true);
  },
});


async function readProfileUpdateRequest(req: any) {
  const body = req.body ?? {};
  return {
    nameFromRequest: body.name,
    phoneFromRequest: body.contactNumber ?? body.phone,
    profileImageUrl: body.profilePictureUrl ?? body.profileImage,
  };
}

function handleProfileUpdateError(res: any, e: unknown, fallbackMessage: string) {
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
router.put("/me", authMiddleware, uploadProfileImage.single("image"), async (req, res) => {
  const { id } = (req as AuthRequest).user;

  try {
    const { name, contactNumber, phone, removeProfilePicture } = req.body ?? {};
    const normalizedPhone = contactNumber ?? phone;
    const dataToUpdate: { name?: string; contactNumber?: string | null; profilePictureUrl?: string | null } = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name must be a non-empty string" });
      }
      dataToUpdate.name = name.trim();
    }

    if (normalizedPhone !== undefined) {
      if (normalizedPhone !== null && typeof normalizedPhone !== "string") {
        return res.status(400).json({ message: "Contact number must be a string or null" });
      }
      dataToUpdate.contactNumber = normalizedPhone;
    }

    if (req.file) {
      dataToUpdate.profilePictureUrl = `/uploads/profiles/${req.file.filename}`;
    } else if (removeProfilePicture === "true" || removeProfilePicture === true) {
      dataToUpdate.profilePictureUrl = null;
    } else if (req.body?.profilePictureUrl !== undefined) {
      dataToUpdate.profilePictureUrl = req.body.profilePictureUrl || null;
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return res.status(400).json({ message: "No valid profile fields were provided" });
    }

    const updatedUser = await prisma.user.update({ where: { id }, data: dataToUpdate });
    res.json(sanitizeUser(updatedUser));
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    res.status(500).json({ message: "Failed to update profile", error: errorMessage });
  }
});

router.use((error: unknown, _req: unknown, res: any, next: any) => {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "Image must be under 3 MB" });
  }
  if (error instanceof Error && error.message === "Image must be JPG, PNG, or WebP") {
    return res.status(400).json({ message: error.message });
  }
  return next(error);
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
