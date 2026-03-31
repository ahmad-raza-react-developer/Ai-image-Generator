"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateImageFromPrompt = generateImageFromPrompt;
const generative_ai_1 = require("@google/generative-ai");
const env_1 = require("../config/env");
const crypto = __importStar(require("crypto"));
const genAI = new generative_ai_1.GoogleGenerativeAI(env_1.env.GEMINI_API_KEY || "dummy-key");
async function generateImageFromPrompt(options) {
    if (!env_1.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not configured. AI functions are disabled.");
    }
    try {
        console.log(`Generating image natively via Gemini 2.5 Flash Image with prompt: ${options.prompt}`);
        const imageModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image" });
        const result = await imageModel.generateContent(options.prompt);
        const candidates = result.response.candidates;
        if (candidates && candidates.length > 0) {
            const parts = candidates[0].content.parts;
            if (parts && parts.length > 0 && parts[0].inlineData) {
                const base64Data = parts[0].inlineData.data;
                console.log("Image successfully generated natively by Gemini!");
                return Buffer.from(base64Data, "base64");
            }
        }
        throw new Error("Gemini returned success but no inline image data was provided.");
    }
    catch (error) {
        console.warn(`⚠️ Native Gemini image generation failed (Rate Limit/Quota). Falling back to Pollinations proxy. Error: ${error.message}`);
        const rSplit = options.resolution.split("x");
        const width = parseInt(rSplit[0]) || 512;
        const height = parseInt(rSplit[1]) || 512;
        const encodedPrompt = encodeURIComponent(options.prompt);
        const seed = crypto.randomInt(1, 1000000);
        const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch image generation: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
    }
}
