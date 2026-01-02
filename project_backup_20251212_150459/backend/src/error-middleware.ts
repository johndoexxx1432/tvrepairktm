import express from "express";
import { logToFile } from "./api/logToFile.js";
const errorMiddleware: express.ErrorRequestHandler = (err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logToFile(`Server error: ${err.message}, stack: ${err.stack}, path: ${req.path}, headers: ${JSON.stringify(req.headers)}, body: ${JSON.stringify(req.body) || req.body}`);
  res.status(500).json({ message: "Internal server error", error: err.message });
};
export default errorMiddleware;
