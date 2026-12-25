const express = require("express");
const router = express.Router();

const { adminLogin } = require("../controllers/adminController");
const {
  getAdminDashboard,
  getAllComplaints,
  updateComplaintStatus,
  deleteComplaint,
} = require("../controllers/adminDashboardController");
const adminProtect = require("../middleware/adminMiddleware");

// Public Route
router.post("/login", adminLogin);

// Protected Route
router.get("/dashboard", adminProtect, getAdminDashboard);
router.get("/complaints", adminProtect, getAllComplaints);
router.put("/complaints/:id", adminProtect, updateComplaintStatus);

router.delete("/complaints/:id", adminProtect, deleteComplaint);
router.get(
  "/complaints/:id/image",
  adminProtect,
  require("../controllers/complaintController").getImage,
);
module.exports = router;
