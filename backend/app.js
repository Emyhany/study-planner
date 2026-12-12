
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

require("dotenv").config();

const tasksRoutes = require("./routes/tasks");
const calendarRoutes = require("./routes/calendar");
const notificationsRoutes = require("./routes/notifications");
const attachmentsRoutes = require("./routes/attachments");
const coursesRoutes = require("./routes/courses");
const authRoutes = require("./routes/auth");

const protect = require("./middleware/authMiddleware");
const db = require("./config/db");

const app = express();

// Security Middleware
app.use(helmet());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many requests. Please try again later."
  }
});

app.use("/api/", apiLimiter);

// CORS Configuration
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/courses", protect, coursesRoutes);
app.use("/api/v1/tasks", protect, tasksRoutes);
app.use("/api/v1/calendar", protect, calendarRoutes);
app.use("/api/v1/notifications", protect, notificationsRoutes);
app.use("/api/v1/attachments", protect, attachmentsRoutes);

// Protected Route Test
app.get("/api/v1/protected", protect, (req, res) => {
  res.json({
    status: "success",
    message: "You accessed a protected route!",
    user: req.user
  });
});

// Home Route
app.get("/", (req, res) => {
  res.send("Study Planner Backend is Running!");
});

// Health Checks
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "Study Planner API is working!"
  });
});

app.get("/api/v1/health", (req, res) => {
  res.json({
    status: "success",
    message: "Study Planner API is working!"
  });
});

// Courses Route Test
app.get("/api/v1/courses-test", (req, res) => {
  res.json({
    status: "success",
    message: "Courses route is reachable!"
  });
});

// Database Connection Test
app.get("/api/v1/test-db", async (req, res) => {
  try {
    const [result] = await db.query("SELECT 1 AS connected");

    res.json({
      status: "success",
      message: "Database connected successfully!",
      data: result
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Database connection failed"
    });
  }
});

module.exports = app;
