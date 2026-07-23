const db = require("../config/db");

// @desc    Get dashboard statistics
// @route   GET /api/dashboard
// @access  Private
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Total Complaints
    const [totalRows] = await db.query(
      "SELECT COUNT(*) AS total FROM complaints WHERE user_id = ?",
      [userId]
    );

    // Pending
    const [pendingRows] = await db.query(
      "SELECT COUNT(*) AS pending FROM complaints WHERE user_id = ? AND status = 'Pending'",
      [userId]
    );

    // In Progress
    const [progressRows] = await db.query(
      "SELECT COUNT(*) AS inProgress FROM complaints WHERE user_id = ? AND status = 'In Progress'",
      [userId]
    );

    // Resolved
    const [resolvedRows] = await db.query(
      "SELECT COUNT(*) AS resolved FROM complaints WHERE user_id = ? AND status = 'Resolved'",
      [userId]
    );

    // Latest 5 Complaints
    const [recentComplaints] = await db.query(
      `
      SELECT
        id,
        title,
        category,
        status,
        priority,
        created_at
      FROM complaints
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 5
      `,
      [userId]
    );

    res.status(200).json({
      success: true,
      stats: {
        total: totalRows[0].total,
        pending: pendingRows[0].pending,
        inProgress: progressRows[0].inProgress,
        resolved: resolvedRows[0].resolved,
      },
      recentComplaints,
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
  getDashboard,
};