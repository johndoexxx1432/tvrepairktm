import express from "express";
import { logToFile } from "./api/logToFile.js";

const errorMiddleware: express.ErrorRequestHandler = (err: Error & { status?: number; statusCode?: number; type?: string }, req, res, next) => {
  const statusCode = err.statusCode || err.status;

  if (statusCode === 413 || err.type === "entity.too.large") {
    res.status(413).json({ message: "The image is too large. Please choose a smaller profile image under 3 MB." });
    return;
  }

  logToFile(`Server error: ${err.message}, stack: ${err.stack}, path: ${req.path}, headers: ${JSON.stringify(req.headers)}, body: ${JSON.stringify(req.body) || req.body}`);
  res.status(500).json({ message: "Internal server error", error: err.message });
};

export default errorMiddleware;
