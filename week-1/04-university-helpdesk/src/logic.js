import { universityInformation } from "./data.js";

export const availableTopics = universityInformation.map((item) => item.topic);

// Small singular/plural and synonym map; anything else must match exactly.
const aliases = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  fee: "fees",
  assignment: "assignments",
  scholarships: "scholarship",
};

const normalise = (text) => String(text).trim().toLowerCase().replace(/\s+/g, " ");

export function getUniversityInformation(topic) {
  const key = normalise(topic);
  const canonical = aliases[key] ?? key;
  const match = universityInformation.find((item) => item.topic === canonical);

  if (match) {
    return { found: true, topic: match.topic, information: match.information };
  }
  return {
    found: false,
    topic,
    message: "No information available for this topic.",
    availableTopics,
  };
}
