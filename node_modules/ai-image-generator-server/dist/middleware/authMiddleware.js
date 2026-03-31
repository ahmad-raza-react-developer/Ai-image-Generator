"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = void 0;
const joseJWT_1 = require("../utils/joseJWT");
const firebase_admin_1 = require("../config/firebase-admin");
const requireAuth = async (req, res, next) => {
    const token = req.cookies?.session || req.headers.authorization?.split("Bearer ")[1];
    if (!token) {
        res.status(401).json({ error: "Unauthorized: No token provided" });
        return;
    }
    try {
        const payload = await (0, joseJWT_1.verifyJWT)(token);
        const uid = payload.uid;
        const userDoc = await firebase_admin_1.adminDb.collection("users").doc(uid).get();
        if (!userDoc.exists) {
            res.status(401).json({ error: "Auth: User not found in database" });
            return;
        }
        const userData = userDoc.data();
        if (userData?.status === "banned" || userData?.status === "suspended") {
            res.status(403).json({ error: "Account suspended or banned" });
            return;
        }
        req.user = { uid, ...userData };
        next();
    }
    catch (error) {
        res.status(401).json({ error: "Unauthorized: Invalid or expired session" });
        return;
    }
};
exports.requireAuth = requireAuth;
