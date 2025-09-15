const express = require("express");
const pool = require("../config/db");
const { authenticate, authorize } = require("../utils/authMiddleware");

const router = express.Router();

// ✅ Get all users (admin only)
router.get("/", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name, email, address, role FROM users ORDER BY name");
    res.json({ success: true, users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Create user (admin only)
router.post("/", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Check if email already exists
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    // Hash password
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, address || null, role]
    );

    res.status(201).json({ 
      success: true, 
      user: { id: result.insertId, name, email, address, role },
      message: "User created successfully" 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get user by ID
router.get("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT id, name, email, address, role FROM users WHERE id = ?", [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Update user
router.put("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;
    
    // Check if user exists
    const [existing] = await pool.query("SELECT id FROM users WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if email is being changed and if it already exists
    if (email) {
      const [emailCheck] = await pool.query("SELECT id FROM users WHERE email = ? AND id != ?", [email, id]);
      if (emailCheck.length > 0) {
        return res.status(400).json({ success: false, message: "Email already exists" });
      }
    }

    // Update user
    await pool.query(
      "UPDATE users SET name = ?, email = ?, address = ?, role = ? WHERE id = ?",
      [name, email, address, role, id]
    );

    res.json({ 
      success: true, 
      user: { id, name, email, address, role },
      message: "User updated successfully" 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Delete user
router.delete("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const [existing] = await pool.query("SELECT id FROM users WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Delete user
    await pool.query("DELETE FROM users WHERE id = ?", [id]);

    res.json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
