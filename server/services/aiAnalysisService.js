const { askGroq } = require("./groqService");

const analyzeComplaint = async (description) => {
  const prompt = `
You are an AI assistant for a Civic Complaint Management System.

Analyze the complaint and return ONLY valid JSON.

Determine:

1. category
2. priority
3. department
4. summary

Rules:

Category must be one of:
- road_damage
- water_leakage
- garbage
- street_light
- drainage
- electricity
- traffic
- public_property
- sanitation
- other

Priority must be one of:
- Low
- Medium
- High

Department examples:
- Road Maintenance Department
- Water Supply Department
- Sanitation Department
- Electricity Department
- Traffic Department
- Drainage Department
- Municipal Engineering Department
- Public Works Department

Summary rules:
- Maximum 20 words
- Mention the main issue
- Mention the location if available
- Do not add extra information

Return ONLY valid JSON.

Example:

{
  "category":"road_damage",
  "priority":"High",
  "department":"Road Maintenance Department",
  "summary":"Large pothole on FC Road causing accidents."
}

Complaint:
"${description}"
`;

  const response = await askGroq(prompt);

  return JSON.parse(response);
};

module.exports = {
  analyzeComplaint,
};