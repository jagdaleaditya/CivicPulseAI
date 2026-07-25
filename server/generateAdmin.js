// const bcrypt = require("bcrypt");

// async function generateHash() {
//   const password = "new123";

//   const hash = await bcrypt.hash(password, 10);

//   console.log("Password Hash:");
//   console.log(hash);
// }

// generateHash();

const bcrypt = require("bcrypt");
const readline = require("readline");
const db = require("./config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (question) => {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
};

async function createOrUpdateAdmin() {
  try {
    console.log("\n==============================");
    console.log("   CivicPulse AI Admin Tool");
    console.log("==============================\n");

    const name = await askQuestion("Enter Admin Name: ");
    const email = await askQuestion("Enter Admin Email: ");
    const password = await askQuestion("Enter Password: ");

    const hashedPassword = await bcrypt.hash(password, 10);

    // Check if admin already exists
    const [rows] = await db.query(
      "SELECT * FROM admins WHERE email = ?",
      [email]
    );

    if (rows.length > 0) {
      // Update existing admin
      await db.query(
        "UPDATE admins SET name = ?, password = ? WHERE email = ?",
        [name, hashedPassword, email]
      );

      console.log("\n✅ Existing admin updated successfully!");
    } else {
      // Create new admin
      await db.query(
        "INSERT INTO admins (name, email, password) VALUES (?, ?, ?)",
        [name, email, hashedPassword]
      );

      console.log("\n✅ New admin created successfully!");
    }

    console.log("\n------------------------------");
    console.log("Admin Details");
    console.log("------------------------------");
    console.log("Name     :", name);
    console.log("Email    :", email);
    console.log("Password :", password);
    console.log("------------------------------\n");

  } catch (error) {
    console.error("\n❌ Error:", error.message);
  } finally {
    rl.close();
    process.exit();
  }
}

createOrUpdateAdmin();