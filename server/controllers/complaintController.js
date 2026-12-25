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

  const draft = parseDraft(req.body);
  if (!draft)
    return res.status(400).json({
      message:
        "Provide a title, a description of at least 10 characters and a location.",
    });
  let old;
  if (id) {
    const { rows } = await db.query(
      "SELECT image,status FROM civicpulse.complaints WHERE id=$1 AND user_id=$2",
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
    return res.status(409).json({
      message:
        "Review expired or draft changed. Go back and review the details again.",
    });
  const { category, priority, summary, department } = data;
  if (await checkDuplicateComplaint(draft, category, id)) {
    return res.status(409).json({
      duplicate: true,
      message:
        "A similar open report already exists at this location. Check the location or describe what is different.",
    });
  }
  const bytes = req.file?.buffer || null;
  if (bytes && db.connect) {
    const { rows } = await db.query(
      "SELECT pg_database_size(current_database()) > 350 * 1024 * 1024 AS full",
    );
    if (rows[0].full)
      return res
        .status(507)
        .json({
          message:
            "Photo storage is full. Remove the photo to submit the report.",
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
    bytes,
  ];
  const result = id
    ? await db.query(
        `UPDATE civicpulse.complaints SET title=$1,description=$2,category=$3,location=$4,image=$5,priority=$6,summary=$7,department=$8,image_bytes=COALESCE($9,image_bytes)
       WHERE id=$10 AND user_id=$11 AND status='Pending'`,
        [...fields, id, user],
      )
    : await db.query(
        `INSERT INTO civicpulse.complaints (title,description,category,location,image,priority,summary,department,image_bytes,user_id,status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'Pending') RETURNING id`,
        [...fields, user],
      );
  if (!result.rowCount)
    return res.status(409).json({
      message: "Report changed during review. Refresh to see its status.",
    });

  if (req.file) removePhoto(old?.image);
  res.status(id ? 200 : 201).json({
    success: true,
    complaintId: Number(id || result.rows[0].id),
    image: photo,
    aiAnalysis: data,
    message: id ? "Report updated." : "Report submitted.",
  });
}

const reportFields =
  "id,user_id,title,description,location,category,image,priority,summary,department,status,created_at";
async function getMyComplaints(req, res) {
  const { rows: complaints } = await db.query(
    `SELECT ${reportFields} FROM civicpulse.complaints WHERE user_id=$1 ORDER BY id DESC`,
    [req.user.id],
  );
  res.json({ success: true, complaints, count: complaints.length });
}
async function getComplaintById(req, res) {
  const { rows } = await db.query(
    `SELECT ${reportFields} FROM civicpulse.complaints WHERE id=$1 AND user_id=$2`,
    [req.params.id, req.user.id],
  );
  if (!rows.length)
    return res.status(404).json({ message: "Report not found." });
  res.json({ success: true, complaint: rows[0] });
}
async function deleteComplaint(req, res) {
  const args = [req.params.id, req.user.id];
  const { rows } = await db.query(
    "SELECT image FROM civicpulse.complaints WHERE id=$1 AND user_id=$2",
    args,
  );
  if (!rows.length)
    return res.status(404).json({ message: "Report not found." });
  await db.query(
    "DELETE FROM civicpulse.complaints WHERE id=$1 AND user_id=$2",
    args,
  );
  removePhoto(rows[0].image);
  res.json({ success: true, message: "Report deleted." });
}
async function getImage(req, res) {
  const { rows } = await db.query(
    "SELECT user_id,image,image_bytes FROM civicpulse.complaints WHERE id=$1 AND ($2 = 1 OR user_id=$3)",
    [req.params.id, req.admin ? 1 : 0, req.user?.id || 0],
  );
  const row = rows[0];
  if (!row?.image || (!req.admin && row.user_id !== req.user?.id))
    return res.sendStatus(404);
  res.set({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (row.image_bytes)
    return res.type("webp").send(Buffer.from(row.image_bytes));
  // Imported legacy attachments can still use the original uploads directory.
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
