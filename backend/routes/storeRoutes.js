const express = require("express");
const pool = require("../config/db");
const { authenticate, authorize } = require("../utils/authMiddleware");

const router = express.Router();

// ✅ Add Store (Only Store Owners or Admin)
router.post("/add", authenticate, authorize(["owner", "admin"]), async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (!name || !owner_id) {
      return res.status(400).json({ error: "Store name and owner_id are required" });
    }

    // check if owner exists and role is owner
    const [owner] = await pool.query("SELECT * FROM users WHERE id = ? AND role = 'owner'", [owner_id]);
    if (owner.length === 0) {
      return res.status(403).json({ error: "Only store owners can add stores" });
    }

    const [result] = await pool.query(
      "INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)",
      [name, email, address, owner_id]
    );

    res.status(201).json({ message: "Store added successfully", storeId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get All Stores (public access)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.rating),2) AS averageRating,
              COUNT(r.id) AS totalRatings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       GROUP BY s.id
       ORDER BY s.name`
    );
    res.json({ success: true, stores: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get Store by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM stores WHERE id = ?", [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Store not found" });
    }

    res.json({ success: true, store: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Create Store (admin only)
router.post("/", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { name, email, address } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ success: false, message: "Store name and email are required" });
    }

    const [result] = await pool.query(
      "INSERT INTO stores (name, email, address) VALUES (?, ?, ?)",
      [name, email, address || null]
    );

    res.status(201).json({ 
      success: true, 
      store: { id: result.insertId, name, email, address },
      message: "Store created successfully" 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Update Store
router.put("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address } = req.body;
    
    // Check if store exists
    const [existing] = await pool.query("SELECT id FROM stores WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Store not found" });
    }

    // Update store
    await pool.query(
      "UPDATE stores SET name = ?, email = ?, address = ? WHERE id = ?",
      [name, email, address, id]
    );

    res.json({ 
      success: true, 
      store: { id, name, email, address },
      message: "Store updated successfully" 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Delete Store
router.delete("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if store exists
    const [existing] = await pool.query("SELECT id FROM stores WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Store not found" });
    }

    // Delete store
    await pool.query("DELETE FROM stores WHERE id = ?", [id]);

    res.json({ success: true, message: "Store deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get Store Stats
router.get("/:id/stats", async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rows] = await pool.query(
      `SELECT 
        ROUND(AVG(rating), 2) AS averageRating,
        COUNT(*) AS totalRatings
       FROM ratings 
       WHERE store_id = ?`,
      [id]
    );

    const stats = rows[0] || { averageRating: 0, totalRatings: 0 };
    res.json({ success: true, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Owner Dashboard: their store ratings summary and raters
router.get("/owner/dashboard", authenticate, authorize(["owner"]), async (req, res) => {
  try {
    const [storeRows] = await pool.query("SELECT id, name FROM stores WHERE owner_id = ?", [req.user.id]);
    if (storeRows.length === 0) return res.json({ store: null, avg_rating: null, raters: [] });
    const store = storeRows[0];

    const [[avgRow]] = await pool.query("SELECT ROUND(AVG(rating),2) as avg_rating FROM ratings WHERE store_id = ?", [store.id]);
    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ? ORDER BY r.updated_at DESC`,
      [store.id]
    );
    res.json({ store, avg_rating: avgRow.avg_rating || 0, raters });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
