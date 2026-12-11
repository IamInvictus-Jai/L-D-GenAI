import express from "express";
import { llm } from "./llm.js";
import { buildMessages } from "./prompt.js";

const app = express();
app.use(express.json());

const isBlank = (value) => typeof value !== "string" || !value.trim();
const requiredFields = ["topic", "difficulty", "question", "candidateAnswer"];

// Returns the text of an AI message, or "" when there is none.
function extractText(message) {
  if (typeof message?.text === "string" && message.text.trim()) return message.text.trim();
  if (typeof message?.content === "string") return message.content.trim();
  if (Array.isArray(message?.content)) {
    return message.content
      .filter((block) => block?.type === "text" && typeof block.text === "string")
      .map((block) => block.text)
      .join("")
      .trim();
  }
  return "";
}

app.post("/interview/evaluate", async (req, res) => {
  const body = req.body ?? {};

  for (const field of requiredFields) {
    if (isBlank(body[field])) {
      return res.status(400).json({ error: `${field} must be a non-empty string` });
    }
  }
  if (body.referenceAnswer !== undefined && isBlank(body.referenceAnswer)) {
    return res.status(400).json({ error: "referenceAnswer must be a non-blank string when provided" });
  }

  const input = {
    topic: body.topic.trim(),
    difficulty: body.difficulty.trim(),
    question: body.question.trim(),
    candidateAnswer: body.candidateAnswer.trim(),
    referenceAnswer: body.referenceAnswer?.trim(),
  };

  try {
    const message = await llm.invoke(buildMessages(input));
    const feedback = extractText(message);
    if (!feedback) {
      return res.status(502).json({ error: "AI service failed" });
    }
    return res.status(200).json({ response: feedback });
  } catch (error) {
    console.error("Gemini call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

// Converts body parsing errors (e.g. malformed JSON) into JSON 400 responses.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON body" });
  }
  const status = err.status ?? 500;
  if (status >= 500) console.error("Unhandled error:", err.message);
  return res.status(status).json({
    error: status < 500 ? err.message : "Internal server error",
  });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log("Interview feedback system listening on port", PORT));
