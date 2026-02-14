import { Router } from "express";

import { getSocialFeed } from "../services/socialFeedService.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const items = await getSocialFeed();
    res.json(items);
  } catch (error) {
    console.error("[social-feed] failed to return feed", error);
    res.json([]);
  }
});

export default router;
