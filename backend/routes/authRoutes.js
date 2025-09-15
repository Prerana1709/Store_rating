const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const { authenticate, authorize } = require("../utils/authMiddleware");
const { isValidEmail, isValidPassword, validateName, validateAddress, NAME_MIN, NAME_MAX, ADDRESS_MAX } = require("../utils/validators");

const router = express.Router();

// ✅ Signup API
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // 1. Validate input (address is optional)
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Name, email, password, and role are required" });
    }
    if (!validateName(name)) return res.status(400).json({ error: `Name must be ${NAME_MIN}-${NAME_MAX} chars` });
    if (!isValidEmail(email)) return res.status(400).json({ error: "Invalid email" });
    if (!isValidPassword(password)) return res.status(400).json({ error: "Password 8-16, one uppercase and one special char" });
    if (!validateAddress(address)) return res.status(400).json({ error: `Address max ${ADDRESS_MAX} chars` });

    // 2. Check if email already exists
    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existingUser.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert into DB
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, address || null, role]
    );

    res.status(201).json({
      message: "User registered successfully",
      userId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Login API
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name, email: user.email },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: "7d" }
    );

    res.json({ 
      success: true, 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        address: user.address 
      } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Register endpoint (for frontend compatibility)
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, address, role = 'user' } = req.body;

    // 1. Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (!validateName(name)) return res.status(400).json({ message: `Name must be ${NAME_MIN}-${NAME_MAX} chars` });
    if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email" });
    if (!isValidPassword(password)) return res.status(400).json({ message: "Password 8-16, one uppercase and one special char" });
    if (!validateAddress(address)) return res.status(400).json({ message: `Address max ${ADDRESS_MAX} chars` });

    // 2. Check if email already exists
    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert into DB
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, address || null, role]
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      userId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Token verification endpoint
router.post("/verify", authenticate, async (req, res) => {
  try {
    res.json({ 
      success: true, 
      user: { 
        id: req.user.id, 
        name: req.user.name, 
        email: req.user.email, 
        role: req.user.role 
      } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Update Password (self)
router.put("/update-password", authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Current and new password are required" });
    }
    if (!isValidPassword(newPassword)) return res.status(400).json({ success: false, message: "Password 8-16, one uppercase and one special char" });

    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: "User not found" });
    const user = rows[0];

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(401).json({ success: false, message: "Current password is incorrect" });

    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password = ? WHERE id = ?", [hashed, req.user.id]);
    res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
