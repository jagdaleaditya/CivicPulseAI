const db = require("../config/db");

async function getAdminDashboard(req, res) {
  const {
    rows: [counts],
  } = await db.query(`
    SELECT CAST(count(*) AS integer) AS "totalComplaints",
     CAST(count(*) FILTER (WHERE status='Pending') AS integer) AS "pendingComplaints",
     CAST(count(*) FILTER (WHERE status='In Progress') AS integer) AS "inProgressComplaints",
     CAST(count(*) FILTER (WHERE status='Resolved') AS integer) AS "resolvedComplaints",
     (SELECT CAST(count(*) AS integer) FROM civicpulse.users) AS "totalUsers"
    FROM civicpulse.complaints`);
  const { rows: recentComplaints } = await db.query(`
    SELECT c.id,c.title,c.category,c.status,c.priority,c.created_at,u.name AS citizen
    FROM civicpulse.complaints c JOIN civicpulse.users u ON c.user_id=u.id
    ORDER BY c.id DESC LIMIT 10`);
  res.json({ success: true, ...counts, recentComplaints });
}

async function getAllComplaints(req, res) {
  const values = [];
  const conditions = [];
  if (req.query.search) {
    values.push("%" + req.query.search + "%");
    conditions.push(
      "(lower(c.title) LIKE lower($1) OR lower(c.description) LIKE lower($1) OR lower(u.name) LIKE lower($1))",
    );
  }
  for (const field of ["status", "category", "priority", "department"]) {
    if (req.query[field]) {
      values.push(req.query[field]);
      conditions.push(`c.${field}=$${values.length}`);
    }
  }
  const { rows: complaints } = await db.query(
    `
    SELECT c.id,c.title,c.description,c.category,c.priority,c.department,c.summary,
      c.location,c.image,c.status,c.created_at,u.name AS citizen,u.email
    FROM civicpulse.complaints c JOIN civicpulse.users u ON c.user_id=u.id
    ${conditions.length ? "WHERE " + conditions.join(" AND ") : ""}
    ORDER BY c.id DESC`,
    values,
  );
  res.json({ success: true, count: complaints.length, complaints });
}
const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, category, priority } = req.body;
    const {
      rules,
      priorities,
      departmentFor,
    } = require("../services/aiAnalysisService");
    if (
      !["Pending", "In Progress", "Resolved"].includes(status) ||
      (category !== undefined &&
        (typeof category !== "string" || !Object.hasOwn(rules, category))) ||
      (priority !== undefined && !priorities.includes(priority))
    ) {
      return res
        .status(400)
        .json({ message: "Invalid report status, priority or category." });
    }
    const result = await db.query(
      "UPDATE civicpulse.complaints SET status=$1, category=COALESCE($2,category), department=COALESCE($3,department), priority=COALESCE($4,priority) WHERE id=$5",
      [
        status,
        category ?? null,
        category ? departmentFor(category) : null,
        priority ?? null,
        id,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
    });
  } catch (error) {
    console.error(error.code || error.name);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
const deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await db.query(
      "SELECT image FROM civicpulse.complaints WHERE id=$1",
      [id],
    );
    const result = await db.query(
      "DELETE FROM civicpulse.complaints WHERE id = $1",
      [id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    require("./complaintController").removePhoto(rows[0]?.image);
    res.status(200).json({
      success: true,
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    console.error(error.code || error.name);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAllComplaints,
  updateComplaintStatus,
  deleteComplaint,
};
