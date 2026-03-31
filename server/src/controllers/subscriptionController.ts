import { Response } from "express";
import { AuthRequest } from "../types";
import { adminDb } from "../config/firebase-admin";

export const requestUpgrade = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const uid = req.user!.uid as string;
        const { planId, planName, price, tokens } = req.body;
        
        if (!planId || !planName) {
            res.status(400).json({ error: "Missing plan details" });
            return;
        }

        const requestRef = adminDb.collection("upgradeRequests").doc();
        await requestRef.set({
            id: requestRef.id,
            userId: uid,
            email: req.user!.email,
            planId,
            planName,
            price: price || 0,
            tokens: tokens || 0,
            status: "pending",
            createdAt: new Date()
        });

        res.status(200).json({ success: true, message: "Upgrade request submitted successfully" });
    } catch (error: any) {
        console.error("Request upgrade error:", error);
        res.status(500).json({ error: "Failed to submit upgrade request" });
    }
};

export const approveUpgrade = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const requestRef = adminDb.collection("upgradeRequests").doc(id as string);
        const requestDoc = await requestRef.get();
        
        if (!requestDoc.exists) {
            res.status(404).json({ error: "Request not found" });
            return;
        }

        const data = requestDoc.data()!;
        if (data.status !== "pending") {
            res.status(400).json({ error: "Request is already processed" });
            return;
        }

        // Update User
        const userRef = adminDb.collection("users").doc(data.userId);
        await adminDb.runTransaction(async (t) => {
            const userDoc = await t.get(userRef);
            if (!userDoc.exists) throw new Error("User associated with request does not exist");
            
            const userData = userDoc.data()!;
            t.update(userRef, {
                planId: data.planId,
                planName: data.planName,
                tokensRemaining: (userData.tokensRemaining || 0) + (data.tokens || 0),
                tokensTotal: (userData.tokensTotal || 0) + (data.tokens || 0),
                updatedAt: new Date()
            });

            t.update(requestRef, {
                status: "approved",
                processedAt: new Date(),
                processedBy: req.user!.uid
            });
        });

        res.status(200).json({ success: true, message: "Upgrade approved successfully" });
    } catch (error: any) {
        console.error("Approve upgrade error:", error);
        res.status(500).json({ error: "Failed to approve upgrade request" });
    }
};

export const rejectUpgrade = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const requestRef = adminDb.collection("upgradeRequests").doc(id as string);
        const requestDoc = await requestRef.get();
        
        if (!requestDoc.exists) {
            res.status(404).json({ error: "Request not found" });
            return;
        }

        const data = requestDoc.data()!;
        if (data.status !== "pending") {
            res.status(400).json({ error: "Request is already processed" });
            return;
        }

        await requestRef.update({
            status: "rejected",
            processedAt: new Date(),
            processedBy: req.user!.uid
        });

        res.status(200).json({ success: true, message: "Upgrade rejected successfully" });
    } catch (error: any) {
        console.error("Reject upgrade error:", error);
        res.status(500).json({ error: "Failed to reject upgrade request" });
    }
};
