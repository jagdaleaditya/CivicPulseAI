require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");

function localDatabase() {
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(":memory:");
  const file =
    process.env.NODE_ENV === "test"
      ? ":memory:"
      : path.join(__dirname, "../local.sqlite");
  db.prepare("ATTACH DATABASE ? AS civicpulse").run(file);
  db.exec(fs.readFileSync(path.join(__dirname, "sqlite.sql"), "utf8"));

  if (
    !db
      .prepare("PRAGMA civicpulse.table_info(complaints)")
      .all()
      .some((c) => c.name === "image_bytes")
  ) {
    db.exec("ALTER TABLE civicpulse.complaints ADD COLUMN image_bytes BLOB");
  }
  // Bind the same numbered parameters used by node-postgres.
  return {
    async query(sql, values = []) {
      const stmt = db.prepare(sql);
      const args = Object.fromEntries(
        values.map((value, i) => ["$" + (i + 1), value]),
      );
      if (stmt.columns().length) {
        const rows = stmt.all(args);
        return { rows, rowCount: rows.length };
      }
      return { rows: [], rowCount: stmt.run(args).changes };
    },
    end: () => db.close(),
  };
}

function postgres() {
  const { Pool } = require("pg");
  const input = process.env.DATABASE_URL;
  if (!/^postgres(ql)?:\/\//i.test(input || "")) {
    throw Error("Set DATABASE_URL to the Supabase PostgreSQL connection URI.");
  }
  let url;
  try {
    url = new URL(input);
  } catch {
    throw Error("Invalid DATABASE_URL. URL-encode the database password.");
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  // The server controls TLS. A connection string must not override certificate checks.
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("ssl") || key === "host") url.searchParams.delete(key);
  }
  const ca = process.env.PG_CA_CERT?.replace(/\\n/g, "\n");
  const pool = new Pool({
    connectionString: url.href,
    ssl: local ? false : { rejectUnauthorized: true, ...(ca && { ca }) },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
  pool.on("error", (err) =>
    console.error("Idle database connection failed:", err.code),
  );
  return pool;
}

module.exports =
  process.env.CIVIC_LOCAL === "1" && process.env.NODE_ENV !== "production"
    ? localDatabase()
    : postgres();
