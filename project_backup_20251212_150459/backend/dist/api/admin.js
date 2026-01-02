import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { prisma } from "../db.js";
const router = express.Router();
// =======================================
// Protect ALL admin routes
// =======================================
router.use(authMiddleware, requireAdmin);
// =======================================
// Get all users
// =======================================
router.get("/users", async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                email: true,
                role: true,
                name: true,
                createdAt: true
            }
        });
        res.json(users);
    }
    catch (error) {
        console.error("Get users failed:", error.message);
        res.status(500).json({ message: "Failed to retrieve users" });
    }
});
// =======================================
// Get platform statistics
// =======================================
router.get("/stats", async (req, res) => {
    try {
        const [totalUsers, totalRequests, totalReviews, totalProducts] = await Promise.all([
            prisma.user.count(),
            prisma.repairRequest.count(),
            prisma.review.count(),
            prisma.product.count()
        ]);
        res.json({
            totalUsers,
            totalRequests,
            totalReviews,
            totalProducts
        });
    }
    catch (error) {
        console.error("Stats failed:", error.message);
        res.status(500).json({ message: "Failed to load statistics" });
    }
});
// =======================================
// Delete a user
// =======================================
router.delete("/users/:id", async (req, res) => {
    try {
        await prisma.user.delete({
            where: { id: req.params.id }
        });
        res.json({ message: "User deleted successfully" });
    }
    catch (error) {
        console.error("Delete user failed:", error.message);
        res.status(500).json({ message: "Failed to delete user" });
    }
});
export default router;
//# sourceMappingURL=admin.js.map