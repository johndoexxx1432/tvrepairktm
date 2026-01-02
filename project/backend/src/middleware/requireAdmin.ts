import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { AuthRequest } from "./authMiddleware.js";

export const requireAdmin: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = (req as AuthRequest).user;

  if (!user || user.role !== "ADMIN") {
    res.status(403).json({ message: "Admin only" });
    return;
  }

  next();
};

// Optional alias so old code using `adminMiddleware` still works
export const adminMiddleware = requireAdmin;
