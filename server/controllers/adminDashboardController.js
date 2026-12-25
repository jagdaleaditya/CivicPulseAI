const db = require("../config/db");

// ==========================================
// Admin Dashboard
// ==========================================
const getAdminDashboard = async (req, res) => {
  try {
    // Total complaints
    const [total] = await db.query("SELECT COUNT(*) AS total FROM complaints");

    // Pending complaints
    const [pending] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='Pending'",
    );

    // In Progress complaints
    const [progress] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='In Progress'",
    );

    // Resolved complaints
    const [resolved] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='Resolved'",
    );

    // Total users
    const [users] = await db.query("SELECT COUNT(*) AS total FROM users");

    // Latest 10 complaints
    const [recent] = await db.query(`
      SELECT
        complaints.id,
        complaints.title,
        complaints.category,
        complaints.status,
        complaints.priority,
        complaints.created_at,
        users.name AS citizen
      FROM complaints
      JOIN users
      ON complaints.user_id = users.id
      ORDER BY complaints.id DESC
      LIMIT 10
    `);

    res.status(200).json({
      success: true,
      totalComplaints: total[0].total,
      pendingComplaints: pending[0].total,
      inProgressComplaints: progress[0].total,
      resolvedComplaints: resolved[0].total,
      totalUsers: users[0].total,
      recentComplaints: recent,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ==========================================
// Get All Complaints
// ==========================================
const getAllComplaints = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      category = "",
      priority = "",
      department = "",
    } = req.query;

    let query = `
      SELECT
        complaints.id,
        complaints.title,
        complaints.description,
        complaints.category,
        complaints.priority,
        complaints.department,
        complaints.summary,
        complaints.location,
        complaints.image,
        complaints.status,
        complaints.created_at,
        users.name AS citizen,
        users.email
      FROM complaints
      JOIN users
      ON complaints.user_id = users.id
      WHERE 1=1
    `;

    const values = [];

    if (search) {
      query += `
        AND (
          complaints.title LIKE ?
          OR complaints.description LIKE ?
          OR users.name LIKE ?
        )
      `;

      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status) {
      query += " AND complaints.status = ?";
      values.push(status);
    }

    if (category) {
      query += " AND complaints.category = ?";
      values.push(category);
    }

    if (priority) {
      query += " AND complaints.priority = ?";
      values.push(priority);
    }

    if (department) {
      query += " AND complaints.department = ?";
      values.push(department);
    }

    query += " ORDER BY complaints.id DESC";

    const [complaints] = await db.query(query, values);

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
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
    const [result] = await db.query(
      "UPDATE complaints SET status=?, category=COALESCE(?,category), department=COALESCE(?,department), priority=COALESCE(?,priority) WHERE id=?",
      [
        status,
        category ?? null,
        category ? departmentFor(category) : null,
        priority ?? null,
        id,
      ],
    );

    if (result.affectedRows === 0) {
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
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
const deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query("SELECT image FROM complaints WHERE id=?", [
      id,
    ]);
    const [result] = await db.query("DELETE FROM complaints WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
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
    console.error(error);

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
