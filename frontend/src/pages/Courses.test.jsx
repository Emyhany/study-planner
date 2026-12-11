
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";

import { ThemeContext } from "../ThemeContext";
import Courses from "./Courses";

vi.mock("axios");

describe("Courses Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("token", "test-token");
  });

  function renderCourses(setDarkMode = vi.fn()) {
    return render(
      <ThemeContext.Provider
        value={{ darkMode: false, setDarkMode }}
      >
        <MemoryRouter>
          <Courses />
        </MemoryRouter>
      </ThemeContext.Provider>
    );
  }

  test("should display loading message initially", () => {
    axios.get.mockReturnValue(new Promise(() => {}));

    renderCourses();

    expect(screen.getByText("Loading courses...")).toBeInTheDocument();
  });

  test("should display empty state when there are no courses", async () => {
    axios.get.mockResolvedValueOnce({
      data: { data: [] }
    });

    renderCourses();

    expect(await screen.findByText("No courses found.")).toBeInTheDocument();
  });

  test("should display courses and their instructors", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        data: [
          {
            id: 1,
            name: "Web Programming",
            instructor: "Dr. Asmaa"
          },
          {
            id: 2,
            name: "Big Data",
            instructor: "Dr. Ramy"
          }
        ]
      }
    });

    renderCourses();

    expect(await screen.findByText("Web Programming")).toBeInTheDocument();
    expect(screen.getByText("Big Data")).toBeInTheDocument();
    expect(screen.getByText("Dr. Asmaa")).toBeInTheDocument();
    expect(screen.getByText("Dr. Ramy")).toBeInTheDocument();
    expect(screen.getByText(/You are enrolled in 2 courses/)).toBeInTheDocument();
  });

  test("should display error when courses request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    axios.get.mockRejectedValueOnce(new Error("Network Error"));

    renderCourses();

    expect(
      await screen.findByText("Failed to load courses. Please try again.")
    ).toBeInTheDocument();

    consoleError.mockRestore();
  });

  test("should toggle dark mode when button is clicked", () => {
    const setDarkMode = vi.fn();

    renderCourses(setDarkMode);

    fireEvent.click(screen.getByRole("button", { name: /Dark Mode/i }));

    expect(setDarkMode).toHaveBeenCalledWith(true);
  });
});
