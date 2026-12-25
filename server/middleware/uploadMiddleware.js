const multer = require("multer");
const sharp = require("sharp");
const { randomUUID } = require("node:crypto");

const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 8, fieldSize: 16384 },
}).single("image");

// Decode, auto-rotate and strip metadata before saving a bounded image with the report.
async function compress(req, res, next) {
  if (!req.file) return next();
  try {
    const input = sharp(req.file.buffer, { limitInputPixels: 25000000 });
    const { format } = await input.metadata();
    if (!["jpeg", "webp", "png"].includes(format))
      return res
        .status(400)
        .json({ message: "Choose a JPEG, WebP or PNG photo." });
    let photo = await input
      .rotate()
      .resize({
        width: 1280,
        height: 1280,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 78 })
      .toBuffer();
    if (photo.length > 512 * 1024)
      photo = await sharp(photo)
        .resize({ width: 800, height: 800, fit: "inside" })
        .webp({ quality: 65 })
        .toBuffer();
    if (photo.length > 512 * 1024)
      return res
        .status(400)
        .json({ message: "Please choose a smaller photo." });
    req.file = { filename: randomUUID() + ".webp", buffer: photo };
    next();
  } catch {
    return res
      .status(400)
      .json({ message: "Choose a readable photo up to 25 megapixels." });
  }
}
module.exports = [receive, compress];
