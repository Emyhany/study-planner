
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

router.use(authorize("admin", "staff", "student"));
// Get all calendar events for the logged-in user
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const [tasks] = await db.query(
      `SELECT
        id,
        title,
        description,
        due_date AS event_date,
        NULL AS start_time,
        NULL AS end_time,
        'Deadline' AS event_type,
        priority,
        status,
        course_id,
        'task' AS source_type
       FROM tasks
       WHERE user_id = ?`,
      [userId]
    );

    const [calendarEvents] = await db.query(
      `SELECT
        id,
        title,
        description,
        event_date,
        start_time,
        end_time,
        event_type,
        NULL AS priority,
        NULL AS status,
        course_id,
        'calendar' AS source_type
       FROM calendar_events
       WHERE user_id = ?`,
      [userId]
    );

    const events = [...tasks, ...calendarEvents].sort(
      (a, b) =>
        new Date(a.event_date) - new Date(b.event_date)
    );

    res.status(200).json({
      status: "success",
      results: events.length,
      data: events
    });

  } catch (error) {
    console.error("Get calendar events error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to retrieve calendar events."
    });
  }
});

// Add a new calendar event
router.post("/events", async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      course_id,
      event_date,
      start_time,
      end_time,
      description,
      event_type
    } = req.body;

    if (!title || !event_date) {
      return res.status(400).json({
        status: "error",
        message: "Title and event date are required."
      });
    }

    const [result] = await db.query(
      `INSERT INTO calendar_events
       (user_id, course_id, title, event_date, start_time, end_time, description, event_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        course_id || null,
        title,
        event_date,
        start_time || null,
        end_time || null,
        description || null,
        event_type || "Study Session"
      ]
    );

    res.status(201).json({
      status: "success",
      message: "Calendar event created successfully.",
      data: { id: result.insertId }
    });

  } catch (error) {
    console.error("Create calendar event error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to create calendar event."
    });
  }
});

// Update a calendar event
router.put("/events/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const eventId = req.params.id;

    const {
      title,
      course_id,
      event_date,
      start_time,
      end_time,
      description,
      event_type
    } = req.body;

    if (!title || !event_date) {
      return res.status(400).json({
        status: "error",
        message: "Title and event date are required."
      });
    }

    const [result] = await db.query(
      `UPDATE calendar_events
       SET title = ?,
           course_id = ?,
           event_date = ?,
           start_time = ?,
           end_time = ?,
           description = ?,
           event_type = ?
       WHERE id = ? AND user_id = ?`,
      [
        title,
        course_id || null,
        event_date,
        start_time || null,
        end_time || null,
        description || null,
        event_type || "Study Session",
        eventId,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Calendar event not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Calendar event updated successfully."
    });

  } catch (error) {
    console.error("Update calendar event error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to update calendar event."
    });
  }
});

// Delete a calendar event
router.delete("/events/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const eventId = req.params.id;

    const [result] = await db.query(
      `DELETE FROM calendar_events
       WHERE id = ? AND user_id = ?`,
      [eventId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Calendar event not found."
      });
    }

    res.status(200).json({
      status: "success",
      message: "Calendar event deleted successfully."
    });

  } catch (error) {
    console.error("Delete calendar event error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to delete calendar event."
    });
  }
});

module.exports = router;
