const db = require("../config/db");

// Avoid sending residents' reports to an LLM or exposing their contents to other users.
function similar(a, b) {
  const terms = (text) =>
    new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  const x = terms(a),
    y = terms(b);
  const matches = [...x].filter((word) => y.has(word)).length;
  return matches / new Set([...x, ...y]).size >= 0.65;
}
async function checkDuplicateComplaint(
  { description, location },
  category,
  excludeId = 0,
) {
  const { rows } = await db.query(
    `SELECT description FROM civicpulse.complaints
   WHERE category=$1 AND LOWER(location)=LOWER($2) AND id<>$3 AND status IN ('Pending','In Progress')
   ORDER BY id DESC LIMIT 50`,
    [category, location, excludeId],
  );
  return rows.some((row) => similar(row.description, description));
}
module.exports = { checkDuplicateComplaint, similar };
