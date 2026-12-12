
import { useState } from "react";
import { BookOpen, User, Mail, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  function validateField(field, value) {
    let message = "";

    if (field === "name") {
      if (!value.trim()) {
        message = "Full name is required.";
      } else if (value.trim().length < 2) {
        message = "Name must be at least 2 characters.";
      }
    }

    if (field === "email") {
      if (!value.trim()) {
        message = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "Please enter a valid email address.";
      }
    }

    if (field === "password") {
      if (!value) {
        message = "Password is required.";
      } else if (value.length < 8) {
        message = "Password must be at least 8 characters.";
      }
    }

    setErrors((prev) => ({
      ...prev,
      [field]: message
    }));

    return !message;
  }

  function handleNameChange(e) {
    const value = e.target.value;
    setName(value);

    if (errors.name) {
      validateField("name", value);
    }
  }

  function handleEmailChange(e) {
    const value = e.target.value;
    setEmail(value);

    if (errors.email) {
      validateField("email", value);
    }
  }

  function handlePasswordChange(e) {
    const value = e.target.value;
    setPassword(value);

    if (errors.password) {
      validateField("password", value);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const nameValid = validateField("name", name);
    const emailValid = validateField("email", email);
    const passwordValid = validateField("password", password);

    if (!nameValid || !emailValid || !passwordValid) {
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:3000/api/v1/auth/register",
        {
          name: name.trim(),
          email: email.trim(),
          password
        }
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <BookOpen size={32} aria-hidden="true" />
        </div>

        <h1>Create Account</h1>

        <p className="auth-subtitle">
          Start organizing your academic life.
        </p>

        <form onSubmit={handleRegister} aria-busy={loading} noValidate>

          <label htmlFor="register-name">Full Name</label>

          <div className="auth-input">
            <User size={18} aria-hidden="true" />
            <input
              id="register-name"
              name="name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={handleNameChange}
              onBlur={() => validateField("name", name)}
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
              required
            />
          </div>

          {errors.name && (
            <p id="name-error" className="auth-error" role="alert">
              {errors.name}
            </p>
          )}

          <label htmlFor="register-email">Email Address</label>

          <div className="auth-input">
            <Mail size={18} aria-hidden="true" />
            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={handleEmailChange}
              onBlur={() => validateField("email", email)}
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              required
            />
          </div>

          {errors.email && (
            <p id="email-error" className="auth-error" role="alert">
              {errors.email}
            </p>
          )}

          <label htmlFor="register-password">Password</label>

          <div className="auth-input">
            <Lock size={18} aria-hidden="true" />
            <input
              id="register-password"
              name="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={handlePasswordChange}
              onBlur={() => validateField("password", password)}
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              aria-describedby="password-hint"
              required
            />
          </div>

          <p id="password-hint" className="auth-hint">
            Password must be at least 8 characters.
          </p>

          {errors.password && (
            <p className="auth-error" role="alert">
              {errors.password}
            </p>
          )}

          {error && (
            <p className="auth-error" role="alert" aria-live="assertive">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-success" role="status" aria-live="polite">
              {success}
            </p>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
