import { tool } from "langchain";
import * as z from "zod";
import { getUniversityInformation, availableTopics } from "./logic.js";

export const universityTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(
      `[tool] get_university_information topic="${topic}" -> ${result.found ? "found" : "not found"}`
    );
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieves official university policy or schedule information for one topic. " +
      `Available topics: ${availableTopics.join(", ")}. ` +
      "Pass exactly one topic per call; to answer about several topics, call the tool once for each. " +
      "If the topic is not available the result says so.",
    schema: z.object({
      topic: z.string().describe("One university topic, e.g. attendance, fees, library"),
    }),
  }
);
