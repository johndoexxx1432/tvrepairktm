export const requireAdmin = (req, res, next) => {
    const user = req.user;
    if (!user || user.role !== "ADMIN") {
        res.status(403).json({ message: "Admin only" });
        return;
    }
    next();
};
// Optional alias so old code using `adminMiddleware` still works
export const adminMiddleware = requireAdmin;
//# sourceMappingURL=requireAdmin.js.map