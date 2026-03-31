"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = void 0;
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        res.status(403).json({ error: "Forbidden: Admin privileges required" });
        return;
    }
    next();
};
exports.requireAdmin = requireAdmin;
