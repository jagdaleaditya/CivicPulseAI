const db = require("../config/db");

async function getDashboard(req, res) {
  const {
    rows: [stats],
  } = await db.query(
    `
    SELECT CAST(count(*) AS integer) AS total,
      CAST(count(*) FILTER (WHERE status='Pending') AS integer) AS pending,
      CAST(count(*) FILTER (WHERE status='In Progress') AS integer) AS "inProgress",
      CAST(count(*) FILTER (WHERE status='Resolved') AS integer) AS resolved
    FROM civicpulse.complaints WHERE user_id=$1`,
    [req.user.id],
  );
  const { rows: recentComplaints } = await db.query(
    `
    SELECT id,title,category,status,priority,created_at
    FROM civicpulse.complaints WHERE user_id=$1 ORDER BY id DESC LIMIT 5`,
    [req.user.id],
  );
  res.json({ success: true, stats, recentComplaints });
}
module.exports = { getDashboard };
