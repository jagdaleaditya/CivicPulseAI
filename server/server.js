require("dotenv").config();
if (process.env.CIVIC_LOCAL === "1" && process.env.NODE_ENV !== "production") {
  process.env.JWT_SECRET ||= require("node:crypto")
    .randomBytes(48)
    .toString("hex");
}
if (!process.env.JWT_SECRET)
  throw new Error("Set JWT_SECRET before starting CivicPulse.");
const express = require("express");
const cors = require("cors");

const dashboardRoutes = require("./routes/dashboardRoutes");
const adminRoutes = require("./routes/adminRoutes");
// Database Connection
require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Root Route
app.get("/", (req, res) => {
  res.send("🚀 CivicPulse AI Backend is Running...");
});

app.get("/api/health", async (req, res) => {
  try {
    await require("./config/check")();
    res.json({ success: true, database: "ready" });
  } catch {
    res.status(503).json({ success: false, database: "unavailable" });
  }
});
// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const upload =
    err.name === "MulterError" || err.message.startsWith("Only .jpeg");
  if (!upload) console.error("Request failed:", err.code || err.name);
  res
    .status(upload ? 400 : err.status || 500)
    .json({
      message: upload
        ? "Upload a JPEG, PNG or WebP up to 5 MB."
        : "Request failed. Please try again.",
    });
});
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(
    port,
    process.env.CIVIC_LOCAL === "1" ? "127.0.0.1" : "0.0.0.0",
    () => console.log("CivicPulse API running on port", port),
  );
}
module.exports = app;
