
import { useState } from "react";
import { BookOpen, Mail, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  function validateField(field, value) {
    let message = "";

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
      }
    }

    setErrors((prev) => ({
      ...prev,
      [field]: message
    }));

    return !message;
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

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    const emailValid = validateField("email", email);
    const passwordValid = validateField("password", password);

    if (!emailValid || !passwordValid) {
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:3000/api/v1/auth/login",
        {
          email: email.trim(),
          password
        }
      );

      localStorage.setItem("token", response.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.data)
      );

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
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

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Sign in to continue your learning journey.
        </p>

        <form onSubmit={handleLogin} aria-busy={loading} noValidate>

          <label htmlFor="login-email">
            Email Address
          </label>

          <div className="auth-input">
            <Mail size={18} aria-hidden="true" />

            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={handleEmailChange}
              onBlur={() => validateField("email", email)}
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              required
            />
          </div>

          {errors.email && (
            <p
              id="login-email-error"
              className="auth-error"
              role="alert"
            >
              {errors.email}
            </p>
          )}

          <label htmlFor="login-password">
            Password
          </label>

          <div className="auth-input">
            <Lock size={18} aria-hidden="true" />

            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              onBlur={() => validateField("password", password)}
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              required
            />
          </div>

          {errors.password && (
            <p
              id="login-password-error"
              className="auth-error"
              role="alert"
            >
              {errors.password}
            </p>
          )}

          {error && (
            <p
              className="auth-error"
              role="alert"
              aria-live="assertive"
            >
              {error}
            </p>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
