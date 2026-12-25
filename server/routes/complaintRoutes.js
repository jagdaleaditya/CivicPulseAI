const express = require("express");
const router = express.Router();

const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// All complaint routes require a logged-in user
router.post("/", protect, upload.single("image"), createComplaint);
router.get("/my", protect, getMyComplaints);
router.get("/:id", protect, getComplaintById);
router.put("/:id", protect, upload.single("image"), updateComplaint);
router.delete("/:id", protect, deleteComplaint);

router.get(
  "/:id/image",
  protect,
  require("../controllers/complaintController").getImage,
);
module.exports = router;
