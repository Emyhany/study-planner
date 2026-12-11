
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import Login from "./Login";

vi.mock("axios");

describe("Login Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  function renderLogin() {
    return render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<h1>Dashboard Page</h1>} />
        </Routes>
      </MemoryRouter>
    );
  }

  test("should display login form fields", () => {
    renderLogin();

    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
  });

  test("email and password fields should be required", () => {
    renderLogin();

    expect(screen.getByPlaceholderText("Enter your email")).toBeRequired();
    expect(screen.getByPlaceholderText("Enter your password")).toBeRequired();
  });

  test("should login successfully and navigate to dashboard", async () => {
    const userData = {
      id: 1,
      name: "Test Student",
      email: "test@example.com",
      role: "student"
    };

    axios.post.mockResolvedValueOnce({
      data: {
        token: "fake-jwt-token",
        data: userData
      }
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "Password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:3000/api/v1/auth/login",
        {
          email: "test@example.com",
          password: "Password123"
        }
      );

      expect(localStorage.getItem("token")).toBe("fake-jwt-token");
      expect(JSON.parse(localStorage.getItem("user"))).toEqual(userData);
      expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    });
  });

  test("should display error when login fails", async () => {
    axios.post.mockRejectedValueOnce({
      response: {
        data: {
          message: "Invalid email or password."
        }
      }
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "wrong@example.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "WrongPassword" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(
      await screen.findByText("Invalid email or password.")
    ).toBeInTheDocument();
  });
});
