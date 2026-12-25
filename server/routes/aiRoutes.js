const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const { categorizeComplaint } = require("../controllers/aiController");
router.post("/categorize", protect, categorizeComplaint);
module.exports = router;
