const express = require("express");
const router = express.Router();

const { adminLogin } = require("../controllers/adminController");
const { getAdminDashboard } = require("../controllers/adminDashboardController");
const adminProtect = require("../middleware/adminMiddleware");

// Public Route
router.post("/login", adminLogin);

// Protected Route
router.get("/dashboard", adminProtect, getAdminDashboard);

module.exports = router;