const bcrypt = require("bcrypt");
const db = require("../config/db");
const generateToken = require("../utils/generateToken");

const SALT_ROUNDS = 10;

// Simple, dependency-free email format check
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Basic presence validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are all required.",
      });
    }

    // 2. Email format validation
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // 3. Password strength (basic — tweak to your needs)
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    // 4. Duplicate email check
    const { rows: existingUsers } = await db.query(
      "SELECT id FROM civicpulse.users WHERE lower(email) = lower($1)",
      [email],
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // 5. Hash the password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // 6. Insert the new user
    const userRole = "citizen";

    const result = await db.query(
      "INSERT INTO civicpulse.users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id",
      [name, email, hashedPassword, userRole],
    );

    const newUserId = result.rows[0].id;

    // 7. Generate token so the user is logged in immediately after registering
    const token = generateToken(newUserId, userRole);

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      token,
      user: {
        id: newUserId,
        name,
        email,
        role: userRole,
      },
    });
  } catch (error) {
    if (error.code === "23505" || error.errcode === 2067) {
      return res
        .status(409)
        .json({
          success: false,
          message: "An account with this email already exists.",
        });
    }
    console.error("Register Error:", error.code || error.name);
    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return a JWT
 * @access  Public
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Basic presence validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // 2. Find user by email
    const { rows: users } = await db.query(
      "SELECT * FROM civicpulse.users WHERE lower(email) = lower($1)",
      [email],
    );

    if (users.length === 0) {
      // Keep the message generic — don't reveal whether the email exists
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = users[0];

    // 3. Compare passwords
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 4. Generate token
    const token = generateToken(user.id, "citizen");

    // 5. Send response (never send back the password hash)
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get the currently logged-in user's profile
 * @access  Private (requires authMiddleware)
 */
const getCurrentUser = async (req, res) => {
  try {
    // req.user is attached by authMiddleware after verifying the token
    const { rows: users } = await db.query(
      "SELECT id, name, email, role, created_at FROM civicpulse.users WHERE id = $1",
      [req.user.id],
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: users[0],
    });
  } catch (error) {
    console.error("Get Current User Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching profile.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
