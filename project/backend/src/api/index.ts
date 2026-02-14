import { Router } from 'express';
//import pushRouter from "./push.js";
// Import routers
import authRouter from './auth.js';
import adminRoutes from "./admin.js";
import usersRouter from './users.js';
import repairsRouter from './repairs.js';
import productsRouter from './products.js';
import reviewsRouter from './reviews.js';
import blogRouter from './blog.js';
import contentRouter from './content.js';
import activityRouter from './activity.js';
import newsletterRouter from './newsletter.js';
import emailsRouter from './emails.js';
import contactRouter from "./contact.js";
import healthRouter from "../routes/health.js";
import notificationsRouter from "./notifications.js";
import socialFeedRouter from "./socialFeed.js";
import socialMediaRouter from "./socialMedia.js";


// Import middlewares
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin, adminMiddleware } from "../middleware/requireAdmin.js";



const router = Router();

/* -------------------------------
   PUBLIC ROUTES
-------------------------------- */
router.use('/auth', authRouter);
router.use('/contact', contactRouter);
router.use('/health', healthRouter);
//router.use("/push", pushRouter);
// Public GET routes
router.use('/content', contentRouter);
router.use('/blog', blogRouter);
router.use('/products', productsRouter);
router.use('/reviews', reviewsRouter);
router.use('/social-feed', socialFeedRouter);
router.use('/social-media', socialMediaRouter);

/* -------------------------------
   USER NOTIFICATIONS
-------------------------------- */
router.use('/notifications', authMiddleware, notificationsRouter);

/* -------------------------------
   PUBLIC REPAIR ROUTES
-------------------------------- */
// Public access for viewing/submitting repair requests.
// Admin-only actions are still protected inside the repairs router.
router.use('/repairs', repairsRouter);

/* -------------------------------
   ADMIN-ONLY ROUTES
-------------------------------- */
router.use('/admin', authMiddleware, adminMiddleware, adminRoutes);
router.use('/users', authMiddleware, adminMiddleware, usersRouter);

// Admin actions on content/blog/products/etc.
router.use('/emails', authMiddleware, adminMiddleware, emailsRouter);
router.use('/newsletter', authMiddleware, adminMiddleware, newsletterRouter);
router.use('/activity', authMiddleware, adminMiddleware, activityRouter);

export default router;
