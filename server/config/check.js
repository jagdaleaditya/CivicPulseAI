const db = require("./db");
async function check() {
  await db.query(`SELECT u.id,u.name,u.email,u.password,u.role,u.created_at,
  a.id,a.name,a.email,a.password,
  c.id,c.user_id,c.title,c.description,c.location,c.category,c.priority,c.department,
  c.summary,c.image,c.image_bytes,c.status,c.created_at
  FROM civicpulse.users u, civicpulse.admins a, civicpulse.complaints c LIMIT 0`);
}

if (require.main === module) {
  check()
    .then(() =>
      console.log("Connected. All required tables and columns are present."),
    )
    .catch((err) => {
      console.error(
        "Database check failed:",
        err.code,
        err.sqlMessage || err.message,
      );
      process.exitCode = 1;
    })
    .finally(() => db.end?.());
}
module.exports = check;
