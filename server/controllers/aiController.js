const {
  analyzeComplaint,
  signReview,
  parseDraft,
} = require("../services/aiAnalysisService");
const {
  checkDuplicateComplaint,
} = require("../services/duplicateComplaintService");

async function categorizeComplaint(req, res) {
  const report = parseDraft(req.body);
  if (!report)
    return res
      .status(400)
      .json({ message: "Check your title, description and location." });
  const data = await analyzeComplaint(report);
  const duplicate = await checkDuplicateComplaint(
    report,
    data.category,
    Number(req.body.id) || 0,
  );
  res.json({
    success: true,
    data,
    duplicate,
    review: signReview(req.user.id, report, data),
  });
}
module.exports = { categorizeComplaint };
