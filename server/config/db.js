require("dotenv").config();
const mysql = require("mysql2/promise");

if (process.env.CIVIC_LOCAL === "1" && process.env.NODE_ENV !== "production") {
  // Explicit development mode only. No external database or credentials required.
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(
    process.env.NODE_ENV === "test"
      ? ":memory:"
      : require("node:path").join(__dirname, "../local.sqlite"),
  );
  db.exec(
    require("node:fs")
      .readFileSync(__dirname + "/schema.sql", "utf8")
      .replaceAll("INT PRIMARY KEY AUTO_INCREMENT", "INTEGER PRIMARY KEY"),
  );
  module.exports = {
    query: async (sql, args = []) => {
      const stmt = db.prepare(sql);
      if (/^\s*SELECT/i.test(sql)) return [stmt.all(...args)];
      const { changes, lastInsertRowid } = stmt.run(...args);
      return [{ affectedRows: changes, insertId: lastInsertRowid }];
    },
  };
} else {
  module.exports = mysql.createPool(
    process.env.DATABASE_URL || {
      socketPath: process.env.DB_SOCKET,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectionLimit: 10,
      waitForConnections: true,
    },
  );
}
