import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

for (const name of ["GEMINI_API_KEY", "GEMINI_MODEL", "TAVILY_API_KEY"]) {
  if (!process.env[name]) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and set it.`);
  }
}

// One chat model, created once and reused by every request.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxRetries: 2,
});
