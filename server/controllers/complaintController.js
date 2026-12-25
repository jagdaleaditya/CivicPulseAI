const db = require("../config/db");
const uploadDir = require("../config/uploads");
const fs = require("node:fs/promises");
const path = require("node:path");
const {
  parseDraft,
  analyzeComplaint,
  readReview,
} = require("../services/aiAnalysisService");
const {
  checkDuplicateComplaint,
} = require("../services/duplicateComplaintService");

function removePhoto(filename) {
  if (filename)
    fs.unlink(path.join(uploadDir, path.basename(filename))).catch(() => {});
}

async function save(req, res) {
  const id = req.params.id,
    user = req.user.id;
  let saved = false;
  try {
    const draft = parseDraft(req.body);
    if (!draft)
      return res
        .status(400)
        .json({
          message:
            "Provide a title, a description of at least 10 characters and a location.",
        });
    let old;
    if (id) {
      const [rows] = await db.query(
        "SELECT image,status FROM complaints WHERE id=? AND user_id=?",
        [id, user],
      );
      old = rows[0];
      if (!old) return res.status(404).json({ message: "Report not found." });
      if (old.status !== "Pending")
        return res
          .status(409)
          .json({ message: "Only pending reports can be edited." });
    }
    const data = req.body.review
      ? readReview(req.body.review, user, draft)
      : await analyzeComplaint(draft);
    if (!data)
      return res
        .status(409)
        .json({
          message:
            "Review expired or draft changed. Go back and review the details again.",
        });
    const { category, priority, summary, department } = data;
    if (await checkDuplicateComplaint(draft, category, id)) {
      return res
        .status(409)
        .json({
          duplicate: true,
          message:
            "A similar open report already exists at this location. Check the location or describe what is different.",
        });
    }
    const photo = req.file?.filename || old?.image || null;
    const fields = [
      draft.title,
      draft.description,
      category,
      draft.location,
      photo,
      priority,
      summary,
      department,
    ];
    const [result] = id
      ? await db.query(
          `UPDATE complaints SET title=?,description=?,category=?,location=?,image=?,priority=?,summary=?,department=?
       WHERE id=? AND user_id=? AND status='Pending'`,
          [...fields, id, user],
        )
      : await db.query(
          `INSERT INTO complaints (title,description,category,location,image,priority,summary,department,user_id,status)
        VALUES (?,?,?,?,?,?,?,?,?,'Pending')`,
          [...fields, user],
        );
    if (!result.affectedRows)
      return res
        .status(409)
        .json({
          message: "Report changed during review. Refresh to see its status.",
        });
    saved = true;
    if (req.file) removePhoto(old?.image);
    res
      .status(id ? 200 : 201)
      .json({
        success: true,
        complaintId: Number(id || result.insertId),
        image: photo,
        aiAnalysis: data,
        message: id ? "Report updated." : "Report submitted.",
      });
  } finally {
    if (!saved) removePhoto(req.file?.filename);
  }
}

async function getMyComplaints(req, res) {
  const [complaints] = await db.query(
    "SELECT * FROM complaints WHERE user_id=? ORDER BY id DESC",
    [req.user.id],
  );
  res.json({ success: true, complaints, count: complaints.length });
}
async function getComplaintById(req, res) {
  const [rows] = await db.query(
    "SELECT * FROM complaints WHERE id=? AND user_id=?",
    [req.params.id, req.user.id],
  );
  if (!rows.length)
    return res.status(404).json({ message: "Report not found." });
  res.json({ success: true, complaint: rows[0] });
}
async function deleteComplaint(req, res) {
  const args = [req.params.id, req.user.id];
  const [rows] = await db.query(
    "SELECT image FROM complaints WHERE id=? AND user_id=?",
    args,
  );
  if (!rows.length)
    return res.status(404).json({ message: "Report not found." });
  await db.query("DELETE FROM complaints WHERE id=? AND user_id=?", args);
  removePhoto(rows[0].image);
  res.json({ success: true, message: "Report deleted." });
}
async function getImage(req, res) {
  const [rows] = await db.query(
    "SELECT user_id,image FROM complaints WHERE id=?",
    [req.params.id],
  );
  const row = rows[0];
  if (!row?.image || (!req.admin && row.user_id !== req.user?.id))
    return res.sendStatus(404);
  res.set({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.sendFile(path.basename(row.image), { root: uploadDir });
}
module.exports = {
  getImage,
  createComplaint: save,
  updateComplaint: save,
  getMyComplaints,
  getComplaintById,
  deleteComplaint,
  removePhoto,
};
