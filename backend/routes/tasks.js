
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

// All three roles can access task routes
router.use(authorize("admin", "staff", "student"));

// Create a new task
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      course_id,
      due_date,
      priority
    } = req.body;

    if (!title || !due_date) {
      return res.status(400).json({
        status: "error",
        message: "Task title and due date are required."
      });
    }

    const [result] = await db.query(
      `INSERT INTO tasks
      (user_id, course_id, title, description, due_date, priority, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        course_id || null,
        title,
        description || null,
        due_date,
        priority || "medium",
        "pending"
      ]
    );

    res.status(201).json({
      status: "success",
      message: "Task created successfully!",
      data: {
        id: result.insertId,
        title,
        description,
        course_id: course_id || null,
        due_date,
        priority: priority || "medium",
        status: "pending"
      }
    });

  } catch (error) {
    console.error("Create task error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to create task."
    });
  }
});

// Get tasks
router.get("/", async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    const [tasks] = isAdmin
      ? await db.query(
          "SELECT * FROM tasks ORDER BY due_date ASC"
        )
      : await db.query(
          "SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date ASC",
          [req.user.id]
        );

    res.status(200).json({
      status: "success",
      results: tasks.length,
      data: tasks
    });

  } catch (error) {
    console.error("Get tasks error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to retrieve tasks."
    });
  }
});

// Update a task
router.put("/:id", async (req, res) => {
  try {
    const {
      title,
      description,
      course_id,
      due_date,
      priority,
      status
    } = req.body;

    const isAdmin = req.user.role === "admin";

    const query = isAdmin
      ? `UPDATE tasks
         SET title = ?, description = ?, course_id = ?,
             due_date = ?, priority = ?, status = ?
         WHERE id = ?`
      : `UPDATE tasks
         SET title = ?, description = ?, course_id = ?,
             due_date = ?, priority = ?, status = ?
         WHERE id = ? AND user_id = ?`;

    const values = [
      title,
      description || null,
      course_id || null,
      due_date,
      priority,
      status,
      req.params.id
    ];

    if (!isAdmin) {
      values.push(req.user.id);
    }

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Task not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task updated successfully."
    });

  } catch (error) {
    console.error("Update task error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to update task."
    });
  }
});

// Delete a task
router.delete("/:id", async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    const query = isAdmin
      ? "DELETE FROM tasks WHERE id = ?"
      : "DELETE FROM tasks WHERE id = ? AND user_id = ?";

    const values = isAdmin
      ? [req.params.id]
      : [req.params.id, req.user.id];

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Task not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task deleted successfully."
    });

  } catch (error) {
    console.error("Delete task error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to delete task."
    });
  }
});

// Update task status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "in_progress",
      "completed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task status."
      });
    }

    const isAdmin = req.user.role === "admin";

    const query = isAdmin
      ? "UPDATE tasks SET status = ? WHERE id = ?"
      : "UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?";

    const values = isAdmin
      ? [status, req.params.id]
      : [status, req.params.id, req.user.id];

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Task not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task status updated successfully.",
      data: { status }
    });

  } catch (error) {
    console.error("Update task status error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to update task status."
    });
  }
});

module.exports = router;
