
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";
import { BookOpen, Users, Sun, Moon } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Courses() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Get JWT Token
        const token = localStorage.getItem("token");

        // Fetch courses with authentication
        const response = await axios.get(
          "http://localhost:3000/api/v1/courses",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setCourses(response.data.data);

      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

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
              You are enrolled in {courses.length} courses. Keep learning!
            </p>
          </div>
        </section>

        <section className="stats-grid">

          {loading && <p>Loading courses...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && courses.length === 0 && (
            <p>No courses found.</p>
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

      </main>
    </div>
  );
}

export default Courses;
