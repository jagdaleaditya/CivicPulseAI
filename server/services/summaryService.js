const { askGroq } = require("./groqService");

const generateSummary = async (description) => {
  const prompt = `
You are an AI assistant for a Civic Complaint Management System.

Summarize the complaint in ONE short sentence.

Rules:
- Maximum 20 words.
- Mention the main issue.
- Mention the location if available.
- Do not add extra information.
- Return ONLY valid JSON.

Example:

{
  "summary": "Large pothole on FC Road causing accidents."
}

Complaint:
"${description}"
`;

  const response = await askGroq(prompt);

  const cleanedResponse = response
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanedResponse);
};

module.exports = {
  generateSummary,
};