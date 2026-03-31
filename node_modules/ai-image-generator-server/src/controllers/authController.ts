import { Request, Response } from "express";
import { adminAuth, adminDb } from "../config/firebase-admin";
import { signJWT } from "../utils/joseJWT";

export const createSession = async (req: Request, res: Response): Promise<void> => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            res.status(400).json({ error: "idToken is required" });
            return;
        }

        const decodedToken = await adminAuth.verifyIdToken(idToken);
        const uid = decodedToken.uid;
        
        const userRef = adminDb.collection("users").doc(uid);
        const userDoc = await userRef.get();
        
        if (!userDoc.exists) {
            const userRecord = await adminAuth.getUser(uid);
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
        } else {
            await userRef.update({ lastLoginAt: new Date() });
        }

        const sessionJwt = await signJWT({ uid });

        res.cookie("session", sessionJwt, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });

        res.status(200).json({ success: true, message: "Logged in successfully" });
    } catch (error: any) {
        console.error("Session creation error:", error);
        res.status(401).json({ error: "Unauthorized request!" });
    }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
    res.clearCookie("session");
    res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const getMe = async (req: any, res: Response): Promise<void> => {
    res.status(200).json({ user: req.user });
};
