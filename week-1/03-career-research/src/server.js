import express from "express";
import { buildUserMessage, runAgent } from "./agent.js";

const app = express();
app.use(express.json());

const isBlank = (value) => typeof value !== "string" || !value.trim();

app.post("/career/analyze", async (req, res) => {
  const body = req.body ?? {};

  for (const field of ["targetRole", "experienceLevel", "location"]) {
    if (isBlank(body[field])) {
      return res.status(400).json({ error: `${field} must be a non-empty string` });
    }
  }
  if (!Array.isArray(body.currentSkills) || body.currentSkills.some(isBlank)) {
    return res.status(400).json({ error: "currentSkills must be an array of non-empty strings (empty array allowed)" });
  }
  const weeksAvailable = body.weeksAvailable ?? 4;
  if (!Number.isInteger(weeksAvailable) || weeksAvailable < 1 || weeksAvailable > 52) {
    return res.status(400).json({ error: "weeksAvailable must be an integer from 1 to 52" });
  }

  const profile = {
    targetRole: body.targetRole.trim(),
    currentSkills: body.currentSkills.map((s) => s.trim()),
    experienceLevel: body.experienceLevel.trim(),
    location: body.location.trim(),
    weeksAvailable,
  };

  try {
    const { text, toolCalls } = await runAgent(buildUserMessage(profile));
    if (!toolCalls.length) console.warn("Warning: agent answered without calling the search tool");
    if (!text) return res.status(502).json({ error: "AI service failed" });
    return res.status(200).json({ response: text });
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

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log("Career research assistant listening on port", PORT));
