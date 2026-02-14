import { Router } from "express";
import path from "path";

import { getThumbnailCacheHeaders, resolveThumbnailPath } from "../services/socialThumbnailService.js";

const router = Router();

router.get("/thumb", async (req, res) => {
  const src = String(req.query.src || "");
  if (!src) {
    return res.status(400).json({ message: "Missing src query parameter" });
  }

  try {
    const localPath = await resolveThumbnailPath(src);
    if (!localPath) {
      return res.status(404).json({ message: "Thumbnail unavailable" });
    }

    res.set(getThumbnailCacheHeaders());
    return res.sendFile(path.resolve(localPath));
  } catch (error) {
    console.error("[social-media] thumb proxy failed", error);
    return res.status(500).json({ message: "Unable to load thumbnail" });
  }
});

export default router;
