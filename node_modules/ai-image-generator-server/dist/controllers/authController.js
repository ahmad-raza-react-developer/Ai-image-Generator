"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.logout = exports.createSession = void 0;
const firebase_admin_1 = require("../config/firebase-admin");
const joseJWT_1 = require("../utils/joseJWT");
const createSession = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            res.status(400).json({ error: "idToken is required" });
            return;
        }
        const decodedToken = await firebase_admin_1.adminAuth.verifyIdToken(idToken);
        const uid = decodedToken.uid;
        const userRef = firebase_admin_1.adminDb.collection("users").doc(uid);
        const userDoc = await userRef.get();
        if (!userDoc.exists) {
            const userRecord = await firebase_admin_1.adminAuth.getUser(uid);
            await userRef.set({
                uid,
                email: userRecord.email || "",
                displayName: userRecord.displayName || "",
                photoURL: userRecord.photoURL || "",
                role: "user",
                planId: "free",
                planName: "Free Plan",
                tokensTotal: 10,
                tokensUsed: 0,
                tokensRemaining: 10,
                status: "active",
                subscriptionStatus: "active",
                subscriptionStartDate: new Date(),
                subscriptionEndDate: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
                lastLoginAt: new Date(),
                totalImagesGenerated: 0,
                provider: userRecord.providerData[0]?.providerId === "google.com" ? "google" : "email"
            });
        }
        else {
            await userRef.update({ lastLoginAt: new Date() });
        }
        const sessionJwt = await (0, joseJWT_1.signJWT)({ uid });
        res.cookie("session", sessionJwt, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(200).json({ success: true, message: "Logged in successfully" });
    }
    catch (error) {
        console.error("Session creation error:", error);
        res.status(401).json({ error: "Unauthorized request!" });
    }
};
exports.createSession = createSession;
const logout = async (req, res) => {
    res.clearCookie("session");
    res.status(200).json({ success: true, message: "Logged out successfully" });
};
exports.logout = logout;
const getMe = async (req, res) => {
    res.status(200).json({ user: req.user });
};
exports.getMe = getMe;
