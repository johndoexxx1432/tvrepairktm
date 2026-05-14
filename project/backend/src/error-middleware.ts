import express from "express";
import { logToFile } from "./api/logToFile.js";

const errorMiddleware: express.ErrorRequestHandler = (
  err: Error & { status?: number; statusCode?: number; type?: string; code?: string },
  req,
  res,
  next,
) => {
  const statusCode = err.statusCode || err.status;

  if (statusCode === 413 || err.type === "entity.too.large") {
    res.status(413).json({
      message: "The image is too large. Please choose a smaller profile image under 3 MB.",
      code: "PAYLOAD_TOO_LARGE",
    });
    return;
  }

  if (err.code === "CORS_ORIGIN_BLOCKED" || err.message.startsWith("CORS blocked")) {
    res.status(403).json({
      message: err.message,
      code: "CORS_ORIGIN_BLOCKED",
    });
    return;
  }

  logToFile(`Server error: ${err.message}, stack: ${err.stack}, path: ${req.path}, headers: ${JSON.stringify(req.headers)}, body: ${JSON.stringify(req.body) || req.body}`);
  res.status(statusCode && statusCode >= 400 ? statusCode : 500).json({
    message: statusCode && statusCode < 500 ? err.message : "Internal server error",
    error: err.message,
  });
};

export default errorMiddleware;
