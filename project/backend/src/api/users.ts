import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { authMiddleware, type AuthRequest } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



const router = Router();
const ADMIN_EMAIL = "tvrepairkathmandu@gmail.com";

// Admin: Get all users
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true, username: true, email: true, role: true, name: true,
                contactNumber: true, profilePictureUrl: true, createdAt: true,
            }
        });
        res.json(users);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to fetch users", error: errorMessage });
    }
});

// Admin: Create a user
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    const { username, email, password, name, role } = req.body;
    if (!username || !email || !password || !name || !role) {
        return res.status(400).json({ message: "All fields are required" });
    }
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: { username, email, password: hashedPassword, name, role },
        });
        const { password: _, ...userToReturn } = newUser;
        res.status(201).json(userToReturn);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to create user", error: errorMessage });
    }
});

// Admin: Update a user
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const userToUpdate = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (userToUpdate?.email === ADMIN_EMAIL && req.body.role && req.body.role !== "ADMIN") {
            return res.status(403).json({ message: "Cannot change the role of the primary admin account." });
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.params.id },
            data: { name: req.body.name, role: req.body.role, email: req.body.email },
        });
        const { password, ...userToReturn } = updatedUser;
        res.json(userToReturn);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to update user", error: errorMessage });
    }
});

// Admin: Delete a user
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const userToDelete = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (userToDelete?.email === ADMIN_EMAIL) {
            return res.status(403).json({ message: "Cannot delete the primary admin account." });
        }
        if ((req as unknown as AuthRequest).user.id === req.params.id) {
            return res.status(403).json({ message: "You cannot delete your own account through this panel." });
        }
        await prisma.user.delete({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to delete user", error: errorMessage });
    }
});

// Current User: Update own profile
router.put("/me", authMiddleware, async (req, res) => {
    const { id } = (req as AuthRequest).user;
    const { name, contactNumber, profilePictureUrl } = req.body ?? {};

    const dataToUpdate: { name?: string; contactNumber?: string | null; profilePictureUrl?: string | null } = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({ message: "Name must be a non-empty string" });
        }
        dataToUpdate.name = name.trim();
    }

    if (contactNumber !== undefined) {
        if (contactNumber !== null && typeof contactNumber !== "string") {
            return res.status(400).json({ message: "Contact number must be a string or null" });
        }
        dataToUpdate.contactNumber = contactNumber;
    }

    if (profilePictureUrl !== undefined) {
        if (profilePictureUrl !== null && typeof profilePictureUrl !== "string") {
            return res.status(400).json({ message: "Profile picture URL must be a string or null" });
        }
        dataToUpdate.profilePictureUrl = profilePictureUrl;
    }

    if (Object.keys(dataToUpdate).length === 0) {
        return res.status(400).json({ message: "No valid profile fields were provided" });
    }

    try {
        const updatedUser = await prisma.user.update({
            where: { id },
            data: dataToUpdate,
        });
        const { password, ...userToReturn } = updatedUser;
        res.json(userToReturn);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to update profile", error: errorMessage });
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
            data: { preferences: req.body }
        });
        res.json(user.preferences);
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        res.status(500).json({ message: "Failed to update preferences", error: errorMessage });
    }
});

export default router;
