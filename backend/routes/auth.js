
const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const { body, validationResult } = require("express-validator");

// Validation error handler
function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "error",
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
}

// ============================
// REGISTER
// ============================
router.post(
  "/register",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required.")
      .isLength({ max: 100 })
      .withMessage("Name must not exceed 100 characters."),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address."),

    body("password")
      .isString()
      .isLength({ min: 8, max: 72 })
      .withMessage("Password must be between 8 and 72 characters.")
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const [existingUser] = await db.query(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );

      if (existingUser.length > 0) {
        return res.status(409).json({
          status: "error",
          message: "Email is already registered."
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const [result] = await db.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        [name, email, hashedPassword]
      );

      res.status(201).json({
        status: "success",
        message: "Account created successfully!",
        data: {
          id: result.insertId,
          name,
          email
        }
      });

    } catch (error) {
      console.error("Registration error:", error.message);

      res.status(500).json({
        status: "error",
        message: "Registration failed."
      });
    }
  }
);

// ============================
// LOGIN
// ============================
router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address."),

    body("password")
      .isString()
      .notEmpty()
      .withMessage("Password is required.")
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const [users] = await db.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
      );

      if (users.length === 0) {
        return res.status(401).json({
          status: "error",
          message: "Invalid email or password."
        });
      }

      const user = users[0];

      const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
      );

      if (!isPasswordCorrect) {
        return res.status(401).json({
          status: "error",
          message: "Invalid email or password."
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          role: user.role
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d"
        }
      );

      res.status(200).json({
        status: "success",
        message: "Login successful!",
        token,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });

    } catch (error) {
      console.error("Login error:", error.message);

      res.status(500).json({
        status: "error",
        message: "Login failed."
      });
    }
  }
);

module.exports = router;
