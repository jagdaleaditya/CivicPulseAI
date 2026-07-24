const express = require("express");

const router = express.Router();

const {
  testGroq,
  categorizeComplaint,
} = require("../controllers/aiController");

router.get("/test", testGroq);
router.post("/categorize", categorizeComplaint);

module.exports = router;
