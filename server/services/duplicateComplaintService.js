const db = require("../config/db");
const { askGroq } = require("./groqService");

const checkDuplicateComplaint = async (description, category) => {
  // Get complaints from the same category
  const [complaints] = await db.query(
    `SELECT id, title, description
     FROM complaints
     WHERE category = ?`,
    [category]
  );

  // No complaints in this category
  if (complaints.length === 0) {
    return {
      duplicate: false,
    };
  }

  // We'll add AI comparison in the next step.
const prompt = `
You are an AI assistant that detects duplicate civic complaints.

New Complaint:
"${description}"

Existing Complaints:
${complaints
  .map(
    (c) => `
ID: ${c.id}
Title: ${c.title}
Description: ${c.description}
`
  )
  .join("\n")}

Determine whether the new complaint is about the same issue as one of the existing complaints.

Return ONLY valid JSON in this format.

If duplicate:

{
  "duplicate": true,
  "complaintId": 3
}

If not duplicate:

{
  "duplicate": false
}
`;

const response = await askGroq(prompt);

const cleanedResponse = response
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

const result = JSON.parse(cleanedResponse);

if (result.duplicate) {
  const complaint = complaints.find(
    (c) => c.id === result.complaintId
  );

  return {
    duplicate: true,
    complaint,
  };
}

return {
  duplicate: false,
};
};

module.exports = {
  checkDuplicateComplaint,
};