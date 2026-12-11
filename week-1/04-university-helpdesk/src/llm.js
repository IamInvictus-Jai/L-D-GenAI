import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and set it.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("Missing GEMINI_MODEL. Set it in .env.");
}

// One model instance, created once and reused by every request.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxRetries: 2,
});
