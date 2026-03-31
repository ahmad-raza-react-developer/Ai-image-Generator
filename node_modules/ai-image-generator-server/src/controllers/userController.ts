import { Response } from "express";
import { AuthRequest } from "../types";
import { adminDb } from "../config/firebase-admin";

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    res.status(200).json({ user: req.user });
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const uid = req.user!.uid as string;
        const { displayName, photoURL } = req.body;
        
        await adminDb.collection("users").doc(uid).update({
            displayName: displayName || req.user!.displayName,
            photoURL: photoURL || req.user!.photoURL,
            updatedAt: new Date()
        });
        
        res.status(200).json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: "Failed to update profile" });
    }
}
