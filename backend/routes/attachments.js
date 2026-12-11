
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authorize = require("../middleware/authorize");

router.use(authorize("admin", "staff", "student"));
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Upload folder
const uploadFolder = path.join(__dirname, "../uploads");

// Multer storage settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" +
      Math.round(Math.random() * 1E9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  }
});

// Allowed file types
const allowedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".jpg",
  ".jpeg",
  ".png"
];

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(new Error("File type is not allowed."));
    }
  }
});

// Upload attachment to a task
router.post(
  "/:taskId",
  (req, res, next) => {
    upload.single("file")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          status: "error",
          message: error.code === "LIMIT_FILE_SIZE"
            ? "File size must not exceed 10 MB."
            : error.message
        });
      }

      next();
    });
  },
  async (req, res) => {
    let uploadedFilePath = null;

    try {
      const userId = req.user.id;
      const taskId = req.params.taskId;

      if (!req.file) {
        return res.status(400).json({
          status: "error",
          message: "Please select a file."
        });
      }

      uploadedFilePath = req.file.path;

      // Check that the task belongs to the logged-in user
      const [tasks] = await db.query(
        "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
        [taskId, userId]
      );

      if (tasks.length === 0) {
        fs.unlinkSync(uploadedFilePath);

        return res.status(404).json({
          status: "error",
          message: "Task not found."
        });
      }

      const fileName = req.file.originalname;
      const fileUrl = `/uploads/${req.file.filename}`;
      const fileType = req.file.mimetype;

      const [result] = await db.query(
        `INSERT INTO attachments
         (task_id, file_name, file_url, file_type)
         VALUES (?, ?, ?, ?)`,
        [taskId, fileName, fileUrl, fileType]
      );

      res.status(201).json({
        status: "success",
        message: "File uploaded successfully!",
        data: {
          id: result.insertId,
          task_id: Number(taskId),
          file_name: fileName,
          file_url: fileUrl,
          file_type: fileType
        }
      });

    } catch (error) {
      if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
        fs.unlinkSync(uploadedFilePath);
      }

      console.error("Upload attachment error:", error.message);

      res.status(500).json({
        status: "error",
        message: "Failed to upload file."
      });
    }
  }
);


// Download an attachment securely
router.get("/download/:id", async (req, res) => {
  try {
    const [attachments] = await db.query(
      `SELECT a.*
       FROM attachments a
       INNER JOIN tasks t ON a.task_id = t.id
       WHERE a.id = ? AND t.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (attachments.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Attachment not found."
      });
    }

    const attachment = attachments[0];

    const filePath = path.join(
      uploadFolder,
      path.basename(attachment.file_url)
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        status: "error",
        message: "File does not exist on the server."
      });
    }

    res.download(filePath, attachment.file_name);

  } catch (error) {
    console.error("Download attachment error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to download attachment."
    });
  }
});

// Get attachments for a task
router.get("/:taskId", async (req, res) => {
  try {
    const [attachments] = await db.query(
      `SELECT a.*
       FROM attachments a
       INNER JOIN tasks t ON a.task_id = t.id
       WHERE a.task_id = ? AND t.user_id = ?
       ORDER BY a.uploaded_at DESC`,
      [req.params.taskId, req.user.id]
    );

    res.status(200).json({
      status: "success",
      results: attachments.length,
      data: attachments
    });

  } catch (error) {
    console.error("Get attachments error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to retrieve attachments."
    });
  }
});


// Delete an attachment
router.delete("/:id", async (req, res) => {
  try {
    const [attachments] = await db.query(
      `SELECT a.*
       FROM attachments a
       INNER JOIN tasks t ON a.task_id = t.id
       WHERE a.id = ? AND t.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (attachments.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Attachment not found."
      });
    }

    const attachment = attachments[0];

    await db.query(
      "DELETE FROM attachments WHERE id = ?",
      [attachment.id]
    );

    const filePath = path.join(
      uploadFolder,
      path.basename(attachment.file_url)
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      status: "success",
      message: "Attachment deleted successfully."
    });

  } catch (error) {
    console.error("Delete attachment error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to delete attachment."
    });
  }
});

module.exports = router;
