
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";

import {
  CalendarDays,
  Clock,
  BookOpen,
  Sun,
  Moon,
  Plus,
  Pencil,
  Trash2,
  X
} from "lucide-react";

import { Link } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Calendar() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [events, setEvents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    event_type: "Study Session",
    course_id: "",
    event_date: "",
    start_time: "",
    end_time: "",
    description: ""
  };

  const [formData, setFormData] = useState(emptyForm);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  async function fetchEvents() {
    try {
      const response = await axios.get(
        "http://localhost:3000/api/v1/calendar",
        config
      );

      setEvents(response.data.data || []);

    } catch (err) {
      console.error("Fetch calendar error:", err);
      setError(
        err.response?.data?.message ||
        "Failed to load calendar events."
      );
    } finally {
      setLoading(false);
    }
  }

  async function fetchCourses() {
    try {
      const response = await axios.get(
        "http://localhost:3000/api/v1/courses",
        config
      );

      setCourses(response.data.data || []);

    } catch (err) {
      console.error("Fetch courses error:", err);
    }
  }

  useEffect(() => {
    fetchEvents();
    fetchCourses();
  }, []);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(event) {
    setEditingId(event.id);

    setFormData({
      title: event.title || "",
      event_type: event.event_type || "Study Session",
      course_id: event.course_id || "",
      event_date: String(event.event_date).slice(0, 10),
      start_time: event.start_time
        ? String(event.start_time).slice(0, 5)
        : "",
      end_time: event.end_time
        ? String(event.end_time).slice(0, 5)
        : "",
      description: event.description || ""
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSaveEvent(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...formData,
        course_id: formData.course_id || null,
        start_time: formData.start_time || null,
        end_time: formData.end_time || null
      };

      if (editingId !== null) {
        await axios.put(
          `http://localhost:3000/api/v1/calendar/events/${editingId}`,
          payload,
          config
        );

        setSuccess("Event updated successfully!");

      } else {
        await axios.post(
          "http://localhost:3000/api/v1/calendar/events",
          payload,
          config
        );

        setSuccess("Event added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchEvents();

    } catch (err) {
      console.error("Save event error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to save event."
      );

    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteEvent(eventId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(
        `http://localhost:3000/api/v1/calendar/events/${eventId}`,
        config
      );

      setSuccess("Event deleted successfully!");

      await fetchEvents();

    } catch (err) {
      console.error("Delete event error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to delete event."
      );
    }
  }

  const deadlines = events.filter(
    event => event.source_type === "task"
  ).length;

  const studySessions = events.filter(
    event =>
      event.source_type === "calendar" &&
      event.event_type === "Study Session"
  ).length;

  function formatDate(date) {
    if (!date) return "Not specified";

    const parts = String(date).slice(0, 10).split("-");

    if (parts.length !== 3) return String(date);

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatTime(time) {
    if (!time) return "";
    return String(time).slice(0, 5);
  }

  return (
    <div className={`dashboard-container ${darkMode ? "dark-theme" : ""}`}>

      <aside className="sidebar">
        <h2 className="logo">StudyPlanner.</h2>

        <p className="menu-title">MENU</p>

        <nav>
          <Link to="/" className="nav-item">Dashboard</Link>
          <Link to="/courses" className="nav-item">My Courses</Link>
          <Link to="/tasks" className="nav-item">My Tasks</Link>
          <Link to="/calendar" className="nav-item active">Calendar</Link>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused. Keep learning.</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>Calendar</h2>
            <p>Keep track of your study schedule and deadlines.</p>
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
            <h1>Study Calendar 📅</h1>
            <p>Never miss an important deadline.</p>
          </div>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple"><CalendarDays /></div>
            <p>Total Events</p>
            <h2>{events.length}</h2>
            <span>Scheduled events</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <p>Deadlines</p>
            <h2>{deadlines}</h2>
            <span>Task due dates</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><BookOpen /></div>
            <p>Study Sessions</p>
            <h2>{studySessions}</h2>
            <span>Planned study sessions</span>
          </div>

        </section>

        <section className="content-card">

          <div className="card-heading">
            <h3>Upcoming Events</h3>

            <button
              className="theme-toggle"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add New Event
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSaveEvent}
              style={{
                display: "grid",
                gap: "15px",
                margin: "20px 0",
                padding: "20px",
                border: "1px solid #ddd",
                borderRadius: "12px"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <h3>{editingId !== null ? "Edit Event" : "Create New Event"}</h3>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData(emptyForm);
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <label>Event Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter event title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <label>Event Type</label>
              <select
                name="event_type"
                value={formData.event_type}
                onChange={handleChange}
              >
                <option value="Study Session">Study Session</option>
                <option value="Lecture">Lecture</option>
                <option value="Exam">Exam</option>
                <option value="Meeting">Meeting</option>
                <option value="Other">Other</option>
              </select>

              <label>Course</label>
              <select
                name="course_id"
                value={formData.course_id}
                onChange={handleChange}
              >
                <option value="">No course selected</option>

                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>

              <label>Event Date</label>
              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleChange}
                required
              />

              <label>Start Time</label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
              />

              <label>End Time</label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
              />

              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter event description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
              />

              <button
                type="submit"
                className="theme-toggle"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Event"
                    : "Save Event"}
              </button>
            </form>
          )}

          {success && (
            <p style={{ color: "green", margin: "15px 0" }}>
              {success}
            </p>
          )}

          {error && (
            <p style={{ color: "red", margin: "15px 0" }}>
              {error}
            </p>
          )}

          {loading && <p>Loading calendar events...</p>}

          {!loading && events.length === 0 && (
            <p>No events found. Add a new event or create tasks.</p>
          )}

          {!loading && events.map(event => (
            <div
              className="task-item"
              key={`${event.source_type}-${event.id}`}
            >

              <div className="stat-icon purple">
                <CalendarDays size={20} />
              </div>

              <div style={{ flex: 1 }}>
                <h4>{event.title}</h4>

                <p>{formatDate(event.event_date)}</p>

                {event.start_time && (
                  <p>
                    {formatTime(event.start_time)}
                    {event.end_time && ` - ${formatTime(event.end_time)}`}
                  </p>
                )}

                <p>{event.event_type}</p>

                {event.description && <p>{event.description}</p>}
              </div>

              {event.source_type === "task" ? (
                <>
                  <span className={`priority ${(event.priority || "medium").toLowerCase()}`}>
                    {(event.priority || "medium").toUpperCase()}
                  </span>

                  <span className="task-status">
                    {event.status}
                  </span>
                </>
              ) : (
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    title="Edit event"
                    onClick={() => openEditForm(event)}
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    type="button"
                    title="Delete event"
                    onClick={() => handleDeleteEvent(event.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}

            </div>
          ))}

        </section>

      </main>
    </div>
  );
}

export default Calendar;
