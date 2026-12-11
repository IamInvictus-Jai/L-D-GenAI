import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and set it.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("Missing GEMINI_MODEL. Set it in .env.");
}

// One chat model, created once and reused by every request.
export const llm = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  temperature: 0.2,
  maxRetries: 2,
});
