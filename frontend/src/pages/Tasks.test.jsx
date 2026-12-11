
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import { ThemeContext } from "../ThemeContext";
import Tasks from "./Tasks";

vi.mock("axios");

describe("Tasks Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("token", "test-token");
  });

  function renderTasks() {
    return render(
      <ThemeContext.Provider
        value={{ darkMode: false, setDarkMode: vi.fn() }}
      >
        <MemoryRouter>
          <Tasks />
        </MemoryRouter>
      </ThemeContext.Provider>
    );
  }

  test("should display loading message initially", () => {
    axios.get.mockImplementation(() => new Promise(() => {}));

    renderTasks();

    expect(screen.getByText("Loading tasks...")).toBeInTheDocument();
  });

  test("should display empty state when there are no tasks", async () => {
    axios.get
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: { data: [] } });

    renderTasks();

    expect(
      await screen.findByText("No tasks found. Your tasks will appear here.")
    ).toBeInTheDocument();

    expect(screen.getByText("Total Tasks")).toBeInTheDocument();
    expect(screen.getByText("Pending Tasks")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  test("should display tasks and calculate task statistics", async () => {
    axios.get
      .mockResolvedValueOnce({
        data: {
          data: [
            {
              id: 1,
              title: "Study React",
              description: "Review components and props",
              course_id: 1,
              course_name: "Web Programming",
              due_date: "2026-12-15",
              priority: "high",
              status: "pending"
            }
          ]
        }
      })
      .mockResolvedValueOnce({
        data: {
          data: [
            { id: 1, name: "Web Programming" }
          ]
        }
      })
      .mockResolvedValueOnce({
        data: {
          data: []
        }
      });

    renderTasks();

    expect(await screen.findByText("Study React")).toBeInTheDocument();
    expect(screen.getByText("Review components and props")).toBeInTheDocument();
    expect(screen.getByText("Web Programming · Due: 2026-12-15")).toBeInTheDocument();

    expect(screen.getByText("Total Tasks").parentElement).toHaveTextContent("1");
    expect(screen.getByText("Pending Tasks").parentElement).toHaveTextContent("1");
  });
});
