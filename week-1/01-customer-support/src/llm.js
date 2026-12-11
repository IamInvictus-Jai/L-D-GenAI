import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and set it.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("Missing GEMINI_MODEL. Set it in .env.");
}

// One client, created once and reused by every request.
export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const model = process.env.GEMINI_MODEL;
