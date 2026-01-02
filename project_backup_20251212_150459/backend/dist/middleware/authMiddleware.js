import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
export const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            res.status(401).json({ message: "No token" });
            return;
        }
        const token = authHeader.replace("Bearer ", "").trim();
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id ?? decoded.userId;
        if (!userId) {
            res.status(401).json({ message: "Invalid token payload" });
            return;
        }
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            res.status(401).json({ message: "Invalid user" });
            return;
        }
        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
        };
        next();
    }
    catch (err) {
        console.error("Auth error:", err);
        res.status(401).json({ message: "Unauthorized" });
    }
};
//# sourceMappingURL=authMiddleware.js.map