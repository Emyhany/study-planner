
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import Register from "./Register";

vi.mock("axios");

describe("Register Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderRegister() {
    return render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
  }

  test("should display registration form fields", () => {
    renderRegister();

    expect(screen.getByPlaceholderText("Enter your name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Create a password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Account" })).toBeInTheDocument();
  });

  test("should require all registration fields", () => {
    renderRegister();

    expect(screen.getByPlaceholderText("Enter your name")).toBeRequired();
    expect(screen.getByPlaceholderText("Enter your email")).toBeRequired();
    expect(screen.getByPlaceholderText("Create a password")).toBeRequired();
  });

  test("should reject password shorter than 8 characters", () => {
    renderRegister();

    const passwordInput = screen.getByPlaceholderText("Create a password");

    fireEvent.change(passwordInput, {
      target: { value: "12345" }
    });

    expect(passwordInput).toHaveAttribute("minLength", "8");
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("should register successfully", async () => {
    axios.post.mockResolvedValueOnce({
      data: {
        message: "Account created successfully!"
      }
    });

    renderRegister();

    fireEvent.change(screen.getByPlaceholderText("Enter your name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Create a password"), {
      target: { value: "Password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:3000/api/v1/auth/register",
        {
          name: "Test User",
          email: "test@example.com",
          password: "Password123"
        }
      );
    });

    expect(
      await screen.findByText("Account created successfully!")
    ).toBeInTheDocument();
  });

  test("should display error when registration fails", async () => {
    axios.post.mockRejectedValueOnce({
      response: {
        data: {
          message: "Email is already registered."
        }
      }
    });

    renderRegister();

    fireEvent.change(screen.getByPlaceholderText("Enter your name"), {
      target: { value: "Test User" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Create a password"), {
      target: { value: "Password123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(
      await screen.findByText("Email is already registered.")
    ).toBeInTheDocument();
  });
});
