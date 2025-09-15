const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { isValidEmail, isValidPassword, validateName, validateAddress, NAME_MIN, NAME_MAX, ADDRESS_MAX } = require("../utils/validators");
const { authenticate, authorize } = require("../utils/authMiddleware");

const router = express.Router();

// All routes below require admin
router.use(authenticate, authorize(["admin"]));

// ✅ Dashboard counts
router.get("/dashboard", async (_req, res) => {
  try {
    const [[users]] = await pool.query("SELECT COUNT(*) as count FROM users");
    const [[stores]] = await pool.query("SELECT COUNT(*) as count FROM stores");
    const [[ratings]] = await pool.query("SELECT COUNT(*) as count FROM ratings");
    res.json({ totalUsers: users.count, totalStores: stores.count, totalRatings: ratings.count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Create user (admin or normal or store_owner)
router.post("/users", async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: "Missing fields" });
    if (!validateName(name)) return res.status(400).json({ error: `Name must be ${NAME_MIN}-${NAME_MAX} chars` });
    if (!isValidEmail(email)) return res.status(400).json({ error: "Invalid email" });
    if (!isValidPassword(password)) return res.status(400).json({ error: "Password 8-16, one uppercase and one special char" });
    if (!validateAddress(address)) return res.status(400).json({ error: `Address max ${ADDRESS_MAX} chars` });
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length) return res.status(400).json({ error: "Email already exists" });
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashed, address || null, role]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ List users with filters and sorting
router.get("/users", async (req, res) => {
  try {
    const { name, email, address, role, sortBy = "name", order = "asc" } = req.query;
    const clauses = [];
    const params = [];
    if (name) { clauses.push("name LIKE ?"); params.push(`%${name}%`); }
    if (email) { clauses.push("email LIKE ?"); params.push(`%${email}%`); }
    if (address) { clauses.push("address LIKE ?"); params.push(`%${address}%`); }
    if (role) { clauses.push("role = ?"); params.push(role); }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const sortable = ["name", "email", "address", "role"];
    const orderBy = sortable.includes(sortBy) ? sortBy : "name";
    const dir = order.toLowerCase() === "desc" ? "DESC" : "ASC";
    const [rows] = await pool.query(`SELECT id, name, email, address, role FROM users ${where} ORDER BY ${orderBy} ${dir}`, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ List stores with owner details and average rating + filters
router.get("/stores", async (req, res) => {
  try {
    const { name, email, address, sortBy = "name", order = "asc" } = req.query;
    const clauses = [];
    const params = [];
    if (name) { clauses.push("s.name LIKE ?"); params.push(`%${name}%`); }
    if (email) { clauses.push("s.email LIKE ?"); params.push(`%${email}%`); }
    if (address) { clauses.push("s.address LIKE ?"); params.push(`%${address}%`); }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const sortable = ["name", "email", "address", "avg_rating"];
    const orderBy = sortable.includes(sortBy) ? sortBy : "name";
    const dir = order.toLowerCase() === "desc" ? "DESC" : "ASC";
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name,
              ROUND(AVG(r.rating),2) AS avg_rating
       FROM stores s
       JOIN users u ON u.id = s.owner_id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY ${orderBy} ${dir}`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;


