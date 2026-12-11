import express from "express";
import { ai, model } from "./llm.js";
import { allowedTones } from "./data.js";
import { buildPrompt } from "./prompt.js";

const app = express();
app.use(express.json());

const isBlank = (value) => typeof value !== "string" || !value.trim();

app.post("/support/reply", async (req, res) => {
  const body = req.body ?? {};

  if (isBlank(body.customerName)) {
    return res.status(400).json({ error: "customerName must be a non-empty string" });
  }
  if (isBlank(body.complaint)) {
    return res.status(400).json({ error: "complaint must be a non-empty string" });
  }
  if (isBlank(body.tone)) {
    return res.status(400).json({ error: "tone must be a non-empty string" });
  }

  const customerName = body.customerName.trim();
  const complaint = body.complaint.trim();
  const tone = body.tone.trim().toLowerCase();
  if (!allowedTones.includes(tone)) {
    return res.status(400).json({ error: `tone must be one of: ${allowedTones.join(", ")}` });
  }

  try {
    const result = await ai.models.generateContent({
      model,
      contents: buildPrompt({ customerName, complaint, tone }),
    });

    const reply = (result.text ?? "").trim();
    if (!reply) {
      return res.status(502).json({ error: "AI service failed" });
    }
    return res.status(200).json({ response: reply });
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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log("Customer support assistant listening on port", PORT));
