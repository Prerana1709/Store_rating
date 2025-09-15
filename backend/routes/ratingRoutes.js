const express = require("express");
const pool = require("../config/db");
const { authenticate, authorize } = require("../utils/authMiddleware");

const router = express.Router();

// ✅ Create Rating
router.post("/", authenticate, async (req, res) => {
  try {
    const { storeId, rating, comment } = req.body;

    if (!storeId || rating === undefined) {
      return res.status(400).json({ success: false, message: "Store ID and rating are required" });
    }

    const numericRating = Number(rating);
    if (!(numericRating >= 1 && numericRating <= 5)) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    // Check if user already rated this store
    const [existing] = await pool.query(
      "SELECT id FROM ratings WHERE user_id = ? AND store_id = ?",
      [req.user.id, storeId]
    );

    if (existing.length > 0) {
      // Update existing rating
      await pool.query(
        "UPDATE ratings SET rating = ?, comment = ?, updated_at = NOW() WHERE user_id = ? AND store_id = ?",
        [numericRating, comment || null, req.user.id, storeId]
      );
    } else {
      // Insert new rating
      await pool.query(
        "INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)",
        [req.user.id, storeId, numericRating, comment || null]
      );
    }

    res.status(201).json({ 
      success: true, 
      message: "Rating submitted successfully",
      rating: { storeId, rating: numericRating, comment }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get All Ratings (with optional store filter)
router.get("/", authenticate, async (req, res) => {
  try {
    const { storeId } = req.query;
    
    let query = `
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
             u.name as userName, u.email as userEmail,
             s.name as storeName
      FROM ratings r 
      JOIN users u ON r.user_id = u.id 
      JOIN stores s ON r.store_id = s.id
    `;
    
    const params = [];
    if (storeId) {
      query += " WHERE r.store_id = ?";
      params.push(storeId);
    }
    
    query += " ORDER BY r.created_at DESC";
    
    const [ratings] = await pool.query(query, params);
    res.json({ success: true, ratings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get Ratings of a Store
router.get("/store/:storeId", async (req, res) => {
  try {
    const { storeId } = req.params;
    const [ratings] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
              u.name as userName, u.email as userEmail
       FROM ratings r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
      [storeId]
    );
    res.json({ success: true, ratings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get Rating by ID
router.get("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
              u.name as userName, u.email as userEmail,
              s.name as storeName
       FROM ratings r 
       JOIN users u ON r.user_id = u.id 
       JOIN stores s ON r.store_id = s.id
       WHERE r.id = ?`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Rating not found" });
    }

    res.json({ success: true, rating: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Update Rating
router.put("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    
    if (rating === undefined) {
      return res.status(400).json({ success: false, message: "Rating is required" });
    }

    const numericRating = Number(rating);
    if (!(numericRating >= 1 && numericRating <= 5)) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    // Check if rating exists and belongs to user
    const [existing] = await pool.query(
      "SELECT id FROM ratings WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Rating not found" });
    }

    // Update rating
    await pool.query(
      "UPDATE ratings SET rating = ?, comment = ?, updated_at = NOW() WHERE id = ?",
      [numericRating, comment || null, id]
    );

    res.json({ 
      success: true, 
      rating: { id, rating: numericRating, comment },
      message: "Rating updated successfully" 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Delete Rating
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if rating exists and belongs to user
    const [existing] = await pool.query(
      "SELECT id FROM ratings WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Rating not found" });
    }

    // Delete rating
    await pool.query("DELETE FROM ratings WHERE id = ?", [id]);

    res.json({ success: true, message: "Rating deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get User Ratings
router.get("/user/:userId", authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const [ratings] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
              s.name as storeName, s.id as storeId
       FROM ratings r 
       JOIN stores s ON r.store_id = s.id 
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );
    res.json({ success: true, ratings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
