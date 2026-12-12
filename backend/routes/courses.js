
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

// Get courses with server-side pagination, search and filtering
router.get(
  "/",
  authorize("admin", "staff", "student"),
  async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);

      const limit = Math.min(
        50,
        Math.max(1, parseInt(req.query.limit, 10) || 6)
      );

      const offset = (page - 1) * limit;

      const search = (req.query.search || "").trim();
      const instructor = (req.query.instructor || "").trim();

      // Debug: Check received filters
      console.log("Courses filters:", {
        search,
        instructor,
        page,
        limit
      });

      let conditions = [];
      let params = [];

      // Search by course name or instructor
      if (search) {
        conditions.push("(name LIKE ? OR instructor LIKE ?)");
        params.push(`%${search}%`, `%${search}%`);
      }

      // Filter by instructor
      if (instructor) {
        conditions.push("instructor LIKE ?");
        params.push(`%${instructor}%`);
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

      // STEP 1: Before COUNT query
      console.log("STEP 1: Before COUNT query");

      const [countResult] = await db.query(
        `SELECT COUNT(*) AS total
         FROM courses
         ${whereClause}`,
        params
      );

      // STEP 2: After COUNT query
      console.log("STEP 2: After COUNT query", countResult);

      const totalResults = countResult[0].total;
      const totalPages = Math.ceil(totalResults / limit);

      // STEP 3: Before courses query
      console.log("STEP 3: Before courses query");

      const [courses] = await db.query(
        `SELECT *
         FROM courses
         ${whereClause}
         ORDER BY id DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      // Debug: Check returned courses
      console.log("Courses returned:", courses);
      console.log("Total matching courses:", totalResults);

      res.status(200).json({
        status: "success",
        results: courses.length,
        pagination: {
          currentPage: page,
          limit,
          totalResults,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        },
        data: courses
      });

    } catch (error) {
      console.error("Get courses error:", error);

      res.status(500).json({
        status: "error",
        message: "Failed to retrieve courses"
      });
    }
  }
);

module.exports = router;
