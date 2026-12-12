
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";
import { BookOpen, Users, Sun, Moon, Search } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Courses() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [instructorInput, setInstructorInput] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    instructor: ""
  });

  const [page, setPage] = useState(1);
  const limit = 6;

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalResults: 0,
    hasNextPage: false,
    hasPreviousPage: false
  });

  useEffect(() => {
    let cancelled = false;

    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login again to view courses.");
        }

        const response = await axios.get(
          "http://localhost:3000/api/v1/courses",
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            params: {
              page,
              limit,
              search: filters.search,
              instructor: filters.instructor
            }
          }
        );

        if (cancelled) return;

        const returnedCourses = response.data.data || [];

        setCourses(returnedCourses);

        setPagination(
          response.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalResults: returnedCourses.length,
            hasNextPage: false,
            hasPreviousPage: false
          }
        );

      } catch (err) {
        if (cancelled) return;

        console.error(
          "Courses error:",
          err.response?.data || err.message
        );

        setCourses([]);
        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load courses. Please try again."
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCourses();

    return () => {
      cancelled = true;
    };
  }, [page, filters]);

  const handleSearch = () => {
    setPage(1);

    setFilters({
      search: searchInput.trim(),
      instructor: instructorInput.trim()
    });
  };

  const handleClear = () => {
    setSearchInput("");
    setInstructorInput("");
    setPage(1);

    setFilters({
      search: "",
      instructor: ""
    });
  };

  return (
    <div className={`dashboard-container ${darkMode ? "dark-theme" : ""}`}>
      <aside className="sidebar">
        <h2 className="logo">StudyPlanner.</h2>
        <p className="menu-title">MENU</p>

        <nav>
          <Link to="/" className="nav-item">Dashboard</Link>
          <Link to="/courses" className="nav-item active">My Courses</Link>
          <Link to="/tasks" className="nav-item">My Tasks</Link>
          <Link to="/calendar" className="nav-item">Calendar</Link>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused. Keep learning.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>My Courses</h2>
            <p>Manage and track your enrolled courses.</p>
          </div>

          <button
            type="button"
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </header>

        <section className="welcome-section">
          <div>
            <h1>My Courses 📚</h1>
            <p>
              You are viewing {pagination.totalResults} courses. Keep learning!
            </p>
          </div>
        </section>

        {/* Search and Instructor Filter */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "25px"
          }}
        >
          <input
            type="text"
            placeholder="Search course or instructor..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              flex: "1",
              minWidth: "200px"
            }}
          />

          <input
            type="text"
            placeholder="Filter by instructor..."
            value={instructorInput}
            onChange={(e) => setInstructorInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              flex: "1",
              minWidth: "180px"
            }}
          />

          <button
            type="button"
            className="theme-toggle"
            onClick={handleSearch}
          >
            <Search size={16} /> Search
          </button>

          <button
            type="button"
            className="theme-toggle"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>

        {/* Courses */}
        <section className="stats-grid">
          {loading && <p>Loading courses...</p>}

          {!loading && error && <p>{error}</p>}

          {!loading && !error && courses.length === 0 && (
            <p>No courses found. Try another search or instructor name.</p>
          )}

          {!loading && !error && courses.map((course) => (
            <div className="stat-card" key={course.id}>
              <div className="stat-icon purple">
                <BookOpen />
              </div>

              <h2>{course.name}</h2>

              <p>Course Instructor</p>

              <span>
                <Users size={14} /> {course.instructor}
              </span>

              <div style={{ marginTop: "18px" }}>
                <p>Course Progress: Not available yet</p>

                <div className="course-progress-bar">
                  <div
                    className="course-progress-fill"
                    style={{ width: "0%" }}
                  />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Pagination */}
        {!loading && !error && pagination.totalResults > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "15px",
              marginTop: "30px"
            }}
          >
            <button
              type="button"
              className="theme-toggle"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              type="button"
              className="theme-toggle"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default Courses;
