import { Response } from "express";
import { AuthRequest } from "../types";
import { generateImageFromPrompt, ImageGenerationOptions } from "../services/geminiService";
import { uploadImageBuffer, deleteImageFile } from "../services/storageService";
import { deductTokens } from "../services/tokenService";
import { adminDb } from "../config/firebase-admin";

export const generateImage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { prompt, negativePrompt, style, resolution, model } = req.body;
        const uid = req.user!.uid as string;
        const cost = req.tokenCost || 3;
        
        const buffer = await generateImageFromPrompt({
            prompt,
            negativePrompt,
            style,
            resolution,
            model
        });

        await deductTokens(uid, cost, `Generated image: ${prompt.substring(0,20)}`, "ephemeral-image");

        const base64Data = buffer.toString("base64");
        const imageUrl = `data:image/jpeg;base64,${base64Data}`;

        const docData = {
             id: "ephemeral-id",
             userId: uid,
             prompt,
             negativePrompt: negativePrompt || "",
             imageUrl,
             resolution,
             style: style || "",
             model,
             tokensUsed: cost,
             status: "completed",
             createdAt: new Date()
        };

        res.status(200).json({ image: docData });
    } catch (error: any) {
        console.error("Image gen error:", error);
        res.status(500).json({ error: error.message || "Failed to generate image" });
    }
};

export const getMyImages = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const uid = req.user!.uid as string;
        const snapshot = await adminDb.collection("images").where("userId", "==", uid).orderBy("createdAt", "desc").get();
        const images = snapshot.docs.map(doc => doc.data());
        res.status(200).json({ images });
    } catch (error: any) {
        res.status(500).json({ error: "Failed to fetch images" });
    }
}
