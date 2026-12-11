
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

// Get all courses
router.get(
  "/",
  authorize("admin", "staff", "student"),
  async (req, res) => {
    try {
      const [courses] = await db.query(
        "SELECT * FROM courses ORDER BY id DESC"
      );

      res.status(200).json({
        status: "success",
        results: courses.length,
        data: courses
      });

    } catch (error) {
      console.error("Get courses error:", error.message);

      res.status(500).json({
        status: "error",
        message: "Failed to retrieve courses"
      });
    }
  }
);

module.exports = router;
