// Import trusted, private Workbench JSON exports into an empty PostgreSQL schema.
const fs = require("node:fs");
const path = require("node:path");
const db = require("./db");
const columns = {
  users: ["id", "name", "email", "password", "created_at"],
  admins: ["id", "name", "email", "password"],
  complaints: [
    "id",
    "user_id",
    "title",
    "description",
    "category",
    "location",
    "image",
    "status",
    "priority",
    "summary",
    "department",
    "created_at",
  ],
};
function readExports(folder) {
  const tables = {};
  for (const name of Object.keys(columns)) {
    const file = path.join(folder, name + ".json");
    if (name === "admins" && !fs.existsSync(file)) {
      tables.admins = [];
      continue;
    }
    const rows = JSON.parse(
      fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""),
    );
    if (!Array.isArray(rows)) throw Error(name + " must be a JSON array");
    for (const [i, row] of rows.entries()) {
      const id = Number(row.id);
      if (!Number.isSafeInteger(id) || id <= 0)
        throw Error(name + " has an invalid ID at row " + (i + 1));
      if (
        name !== "complaints" &&
        !/^\$2[ab]\$\d\d\$[./A-Za-z0-9]{53}$/.test(row.password)
      )
        throw Error(name + " needs bcrypt hashes at row " + (i + 1));
      if (row.image && !/^[\w.-]+\.(?:png|jpe?g|webp)$/i.test(row.image))
        throw Error("Unsafe image filename at row " + (i + 1));
    }
    tables[name] = rows;
  }
  return tables;
}

async function run() {
  const [dir, flag] = process.argv.slice(2);
  if (!dir || !db.connect || (flag && flag !== "--apply"))
    throw Error("Usage: npm run db:import -- /private/export/folder [--apply]");
  const tables = readExports(dir);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL TIME ZONE 'UTC'");
    await client.query(
      "LOCK TABLE civicpulse.users, civicpulse.admins, civicpulse.complaints IN SHARE ROW EXCLUSIVE MODE NOWAIT",
    );
    for (const table of Object.keys(columns)) {
      const result = await client.query(
        `SELECT 1 FROM civicpulse.${table} LIMIT 1`,
      );
      if (result.rowCount)
        throw Error("Import requires empty tables. No records changed.");
    }
    for (const [table, fields] of Object.entries(columns)) {
      const rows = tables[table];
      let maxId = 0;
      const sql = `INSERT INTO civicpulse.${table} (${fields.join(",")}) VALUES (${fields.map((_, i) => "$" + (i + 1)).join(",")})`;
      for (const row of rows) {
        await client.query(
          sql,
          fields.map((field) => row[field] ?? null),
        );
        maxId = Math.max(maxId, Number(row.id));
      }
      // RESTART is transactional, so validation leaves identity counters untouched.
      await client.query(
        `ALTER TABLE civicpulse.${table} ALTER COLUMN id RESTART WITH ${maxId + 1}`,
      );
      console.log(table, rows.length);
    }
    await client.query(flag === "--apply" ? "COMMIT" : "ROLLBACK");
    console.log(
      flag === "--apply"
        ? "Import completed."
        : "Validation passed. Run with --apply to save.",
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

run()
  .catch((err) => {
    // A database error or JSON parse failure can contain personal data.
    console.error(
      "Import failed:",
      err instanceof SyntaxError
        ? "Invalid JSON export"
        : err.code || err.message,
    );
    process.exitCode = 1;
  })
  .finally(() => db.end());
