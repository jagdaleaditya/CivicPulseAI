const db = require("../config/db");

const getAdminDashboard = async (req, res) => {
  try {
    // Total complaints
    const [total] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints"
    );

    // Pending complaints
    const [pending] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='Pending'"
    );

    // In Progress complaints
    const [progress] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='In Progress'"
    );

    // Resolved complaints
    const [resolved] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE status='Resolved'"
    );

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
      JOIN users ON complaints.user_id = users.id
      ORDER BY complaints.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      stats: {
        total: total[0].total,
        pending: pending[0].total,
        inProgress: progress[0].total,
        resolved: resolved[0].total,
      },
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

module.exports = {
  getAdminDashboard,
};