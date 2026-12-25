const fs = require("node:fs");
const path = require("node:path");
const db = require("./db");
const check = require("./check");

async function setup() {
  if (!db.connect) throw Error("Unset CIVIC_LOCAL to set up PostgreSQL.");
  const client = await db.connect();
  try {
    await client.query(
      fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"),
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  await check();
  console.log("CivicPulse PostgreSQL schema is ready.");
}
setup()
  .catch((err) => {
    console.error("Setup failed:", err.code || err.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
