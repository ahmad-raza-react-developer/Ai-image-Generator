import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env";
import * as crypto from "crypto";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || "dummy-key");

export interface ImageGenerationOptions {
  prompt: string;
  negativePrompt?: string;
  style?: string;
  resolution: string;
  model: "gemini-1.5-pro" | "gemini-1.5-flash";
}

export async function generateImageFromPrompt(options: ImageGenerationOptions): Promise<Buffer> {
    if (!env.GEMINI_API_KEY) {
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
    } catch (error: any) {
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
