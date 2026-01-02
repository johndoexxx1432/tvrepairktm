import { logToFile } from "./api/logToFile.js";
const errorMiddleware = (err, req, res, next) => {
    logToFile(`Server error: ${err.message}, stack: ${err.stack}, path: ${req.path}, headers: ${JSON.stringify(req.headers)}, body: ${JSON.stringify(req.body) || req.body}`);
    res.status(500).json({ message: "Internal server error", error: err.message });
};
export default errorMiddleware;
//# sourceMappingURL=error-middleware.js.map