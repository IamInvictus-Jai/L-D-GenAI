import express from "express";
import { runAgent } from "./agent.js";

const app = express();
app.use(express.json());

app.post("/shopping/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }

  try {
    const { text: response } = await runAgent(prompt.trim());
    if (!response) {
      return res.status(502).json({ error: "AI service failed" });
    }
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Agent call failed:", error.message);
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

const PORT = process.env.PORT || 3006;
app.listen(PORT, () => console.log("Shopping advisor agent listening on port", PORT));
