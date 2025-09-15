const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

// Import Routes
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const adminRoutes = require("./routes/adminRoutes");

app.use("/api/auth", authRoutes);     // signup, login
app.use("/api/stores", storeRoutes);  // add store, get stores
app.use("/api/ratings", ratingRoutes); // add rating, get ratings
app.use("/api/admin", adminRoutes);   // admin-only endpoints
app.use("/api/users", require("./routes/userRoutes")); // user management

// Root route
app.get("/", (req, res) => {
  res.send("Backend API working...");
});

// DB connectivity test
app.get("/db-test", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT DATABASE() as db, 1 as ok");
    res.json({ status: "ok", database: rows[0]?.db || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
