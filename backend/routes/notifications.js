
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

router.use(authorize("admin", "staff", "student"));
// Get notifications for the logged-in user
// Automatically create reminders for tasks due within 3 days
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    // Find tasks approaching their deadlines
    const [tasks] = await db.query(
      `SELECT id, title, due_date
       FROM tasks
       WHERE user_id = ?
       AND status != 'completed'
       AND DATE(due_date) >= CURDATE()
       AND DATE(due_date) <= DATE_ADD(CURDATE(), INTERVAL 3 DAY)`,
      [userId]
    );

    // Create a notification for each task
    for (const task of tasks) {
      const message = `Your task "${task.title}" deadline is approaching!`;

      await db.query(
        `INSERT IGNORE INTO notifications
         (user_id, task_id, title, message)
         VALUES (?, ?, ?, ?)`,
        [
          userId,
          task.id,
          "Upcoming Deadline",
          message
        ]
      );
    }

    // Get all notifications for this user
    const [notifications] = await db.query(
      `SELECT *
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    res.status(200).json({
      status: "success",
      results: notifications.length,
      data: notifications
    });

  } catch (error) {
    console.error("Get notifications error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to retrieve notifications."
    });
  }
});


// Mark a notification as read
router.patch("/:id/read", async (req, res) => {
  try {
    const [result] = await db.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Notification not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Notification marked as read."
    });

  } catch (error) {
    console.error("Mark notification as read error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to update notification."
    });
  }
});

module.exports = router;
