"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyImages = exports.generateImage = void 0;
const geminiService_1 = require("../services/geminiService");
const tokenService_1 = require("../services/tokenService");
const firebase_admin_1 = require("../config/firebase-admin");
const generateImage = async (req, res) => {
    try {
        const { prompt, negativePrompt, style, resolution, model } = req.body;
        const uid = req.user.uid;
        const cost = req.tokenCost || 3;
        const buffer = await (0, geminiService_1.generateImageFromPrompt)({
            prompt,
            negativePrompt,
            style,
            resolution,
            model
        });
        await (0, tokenService_1.deductTokens)(uid, cost, `Generated image: ${prompt.substring(0, 20)}`, "ephemeral-image");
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
    }
    catch (error) {
        console.error("Image gen error:", error);
        res.status(500).json({ error: error.message || "Failed to generate image" });
    }
};
exports.generateImage = generateImage;
const getMyImages = async (req, res) => {
    try {
        const uid = req.user.uid;
        const snapshot = await firebase_admin_1.adminDb.collection("images").where("userId", "==", uid).orderBy("createdAt", "desc").get();
        const images = snapshot.docs.map(doc => doc.data());
        res.status(200).json({ images });
    }
    catch (error) {
        res.status(500).json({ error: "Failed to fetch images" });
    }
};
exports.getMyImages = getMyImages;
