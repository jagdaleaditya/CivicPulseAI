const db = require("../config/db");
const fs = require("fs");
const path = require("path");
const { askGroq } = require("../services/groqService");
const { analyzeComplaint } = require("../services/aiAnalysisService");
const { checkDuplicateComplaint } = require("../services/duplicateComplaintService");

/**
 * NOTE ON SCHEMA ASSUMPTIONS
 * ---------------------------------------------------------------------
 * Since the exact columns of your existing `complaints` table weren't
 * specified, this controller assumes the following columns. Rename the
 * fields in the queries below if your table differs:
 *
 *   id            INT (PK, auto increment)
 *   user_id       INT (FK -> users.id)
 *   title         VARCHAR
 *   description   TEXT
 *   category      VARCHAR   (e.g. pothole, garbage, water leakage...)
 *   location      VARCHAR   (address or lat,lng string)
 *   image         VARCHAR   (stored filename/path)
 *   status        VARCHAR   (Pending/In Progress/Resolved/Rejected)
 *   priority      VARCHAR   (Low/Medium/High)
 *   created_at    TIMESTAMP
 *   updated_at    TIMESTAMP
 * ---------------------------------------------------------------------
 */

const ALLOWED_CATEGORIES = [
  "pothole",
  "garbage",
  "water_leakage",
  "streetlight",
  "road_damage",
  "drainage",
  "other",
];

/**
 * @route   POST /api/complaints
 * @desc    Create a new complaint (with optional image upload)
 * @access  Private
 */
const createComplaint = async (req, res) => {
  try {
    const { title, description, location } = req.body;
    const userId = req.user.id;

    // 1. Validate required fields
    if (!title || !description || !location) {
  return res.status(400).json({
    success: false,
    message: "Title, description and location are required.",
  });
}


    if (description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Description must be at least 10 characters long.",
      });
    }

 // Ask AI to categorize the complaint

const aiData = await analyzeComplaint(description);

const category = aiData.category;
const priority = aiData.priority;
const duplicateResult = await checkDuplicateComplaint(
  description,
  category
);
const department = aiData.department;
const summary = aiData.summary;

if (duplicateResult.duplicate) {
  return res.status(409).json({
    success: false,
    duplicate: true,
    message: "A similar complaint already exists.",
    complaint: duplicateResult.complaint,
  });
}

// Image is optional
const imagePath = req.file ? req.file.filename : null;

    // 3. Insert into MySQL
const [result] = await db.query(
  `INSERT INTO complaints
  (user_id, title, description, category, location, image, status, priority, summary,department)
  VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ? ,?)`,
  [
    userId,
    title,
    description,
    category,
    location,
    imagePath,
    priority,
    summary,
    department,
  ]
);

   return res.status(201).json({
  success: true,
  message: "Complaint submitted successfully.",
  complaintId: result.insertId,
  aiAnalysis: aiData,
});
  } catch (error) {
    console.error("Create Complaint Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while creating complaint.",
    });
  }
};

/**
 * @route   GET /api/complaints/my
 * @desc    Get all complaints submitted by the logged-in user
 * @access  Private
 */
const getMyComplaints = async (req, res) => {
  try {
    const userId = req.user.id;

    const [complaints] = await db.query(
      `SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Get My Complaints Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching complaints.",
    });
  }
};

/**
 * @route   GET /api/complaints/:id
 * @desc    Get a single complaint by id (only the owner can view it)
 * @access  Private
 */
const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [complaints] = await db.query(
      `SELECT * FROM complaints WHERE id = ?`,
      [id]
    );

    if (complaints.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const complaint = complaints[0];

    // Ownership check — adjust/remove if admins should bypass this
    if (complaint.user_id !== userId && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this complaint.",
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("Get Complaint By Id Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching complaint.",
    });
  }
};

/**
 * @route   PUT /api/complaints/:id
 * @desc    Update a complaint (only the owner, and only while still Pending)
 * @access  Private
 */
const updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, description, category, location } = req.body;

    // 1. Fetch the existing complaint
    const [complaints] = await db.query(
      `SELECT * FROM complaints WHERE id = ?`,
      [id]
    );

    if (complaints.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const complaint = complaints[0];

    // 2. Ownership check
    if (complaint.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this complaint.",
      });
    }

    // 3. Only allow edits while the complaint is still Pending
    if (complaint.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This complaint can no longer be edited.",
      });
    }

    // 4. Validate category if provided
    if (category && !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}.`,
      });
    }

    // 5. If a new image was uploaded, delete the old one from disk
    let imagePath = complaint.image;
    if (req.file) {
      if (complaint.image) {
        const oldImagePath = path.join(__dirname, "..", "uploads", complaint.image);
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error("Old image cleanup failed:", err.message);
        });
      }
      imagePath = req.file.filename;
    }

    // 6. Update only the fields that were provided (fallback to existing)
    await db.query(
      `UPDATE complaints
       SET title = ?, description = ?, category = ?, location = ?, image = ?
       WHERE id = ?`,
      [
        title || complaint.title,
        description || complaint.description,
        category || complaint.category,
        location || complaint.location,
        imagePath,
        id,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Complaint updated successfully.",
    });
  } catch (error) {
    console.error("Update Complaint Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while updating complaint.",
    });
  }
};

/**
 * @route   DELETE /api/complaints/:id
 * @desc    Delete a complaint (only the owner)
 * @access  Private
 */
const deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [complaints] = await db.query(
      `SELECT * FROM complaints WHERE id = ?`,
      [id]
    );

    if (complaints.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const complaint = complaints[0];

    if (complaint.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this complaint.",
      });
    }

    // Remove the associated image file, if any
    if (complaint.image) {
      const imagePath = path.join(__dirname, "..", "uploads", complaint.image);
      fs.unlink(imagePath, (err) => {
        if (err) console.error("Image cleanup failed:", err.message);
      });
    }

    await db.query(`DELETE FROM complaints WHERE id = ?`, [id]);

    return res.status(200).json({
      success: true,
      message: "Complaint deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Complaint Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting complaint.",
    });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
};
