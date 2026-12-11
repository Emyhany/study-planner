
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";

import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ListTodo,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Sun,
  Moon
} from "lucide-react";

import { Link } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Dashboard() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3000/api/v1/notifications",
          config
        );

        setNotifications(response.data.data || []);

      } catch (error) {
        console.error("Fetch notifications error:", error.message);
      } finally {
        setLoadingNotifications(false);
      }
    };

    fetchNotifications();
  }, []);

  // Count unread notifications
  const unreadCount = notifications.filter(
    notification => !notification.is_read
  ).length;

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await axios.patch(
        `http://localhost:3000/api/v1/notifications/${notificationId}/read`,
        {},
        config
      );

      setNotifications(previous =>
        previous.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: 1 }
            : notification
        )
      );

    } catch (error) {
      console.error("Mark notification as read error:", error.message);
    }
  };

  return (
    <div className={`dashboard-container ${darkMode ? "dark-theme" : ""}`}>

      <aside className="sidebar">
        <h2 className="logo">StudyPlanner.</h2>

        <p className="menu-title">MENU</p>

        <nav>
          <Link to="/" className="nav-item active">
            <LayoutDashboard size={19} /> Dashboard
          </Link>

          <Link to="/courses" className="nav-item">
            <BookOpen size={19} /> My Courses
          </Link>

          <Link to="/tasks" className="nav-item">
            <ListTodo size={19} /> My Tasks
          </Link>

          <Link to="/calendar" className="nav-item">
            <CalendarDays size={19} /> Calendar
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused. Keep learning.</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's your study overview.</p>
          </div>

          <div className="top-actions">

            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>

            <Search size={20} />

            <div style={{ position: "relative", display: "flex" }}>
              <Bell size={22} />

              {unreadCount > 0 && (
                <span style={{
                  position: "absolute",
                  top: "-9px",
                  right: "-10px",
                  background: "#ef4444",
                  color: "white",
                  borderRadius: "50%",
                  minWidth: "19px",
                  height: "19px",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2px"
                }}>
                  {unreadCount}
                </span>
              )}
            </div>

            <div className="avatar">E</div>

          </div>
        </header>

        {/* Real Deadline Notifications */}
        <section style={{
          marginBottom: "25px",
          display: "flex",
          flexDirection: "column",
          gap: "12px"
        }}>

          {loadingNotifications ? (
            <p>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <div className="deadline-alert">
              <div className="deadline-alert-icon">
                <Bell size={22} />
              </div>

              <div className="deadline-alert-text">
                <h3>No Upcoming Deadlines</h3>
                <p>You don't have any tasks due within the next 3 days.</p>
              </div>
            </div>
          ) : (
            notifications.map(notification => (
              <div
                key={notification.id}
                className="deadline-alert"
                style={{
                  opacity: notification.is_read ? 0.65 : 1
                }}
              >
                <div className="deadline-alert-icon">
                  <Bell size={22} />
                </div>

                <div className="deadline-alert-text">
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>

                  {!notification.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      style={{
                        marginTop: "10px",
                        padding: "6px 12px",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        background: "#6c63ff",
                        color: "white"
                      }}
                    >
                      Mark as read
                    </button>
                  )}
                </div>

                <span className="deadline-alert-badge">
                  {notification.is_read ? "Read" : "Reminder"}
                </span>
              </div>
            ))
          )}

        </section>

        <section className="welcome-section">
          <div>
            <h1>Good morning, Student! 👋</h1>
            <p>Let's make today productive and successful.</p>
          </div>

          <Link to="/tasks" className="add-task-btn">
            <Plus size={18} /> Add New Task
          </Link>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen />
            </div>
            <p>Total Courses</p>
            <h2>6</h2>
            <span>Active courses</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <ListTodo />
            </div>
            <p>Total Tasks</p>
            <h2>12</h2>
            <span>4 tasks remaining</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 />
            </div>
            <p>Completed Tasks</p>
            <h2>8</h2>
            <span>Great progress!</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <p>Study Hours</p>
            <h2>24h</h2>
            <span>This week</span>
          </div>

        </section>

        <section className="content-grid">

          <div className="content-card">
            <div className="card-heading">
              <h3>Upcoming Tasks</h3>
              <Link to="/tasks">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="task-item">
              <div className="task-check"></div>
              <div>
                <h4>Complete Web Programming Project</h4>
                <p>Web Programming · Today</p>
              </div>
              <span className="priority high">High</span>
            </div>

            <div className="task-item">
              <div className="task-check"></div>
              <div>
                <h4>Study Database Chapter 4</h4>
                <p>Database · Tomorrow</p>
              </div>
              <span className="priority medium">Medium</span>
            </div>

            <div className="task-item">
              <div className="task-check"></div>
              <div>
                <h4>Prepare Cybersecurity Assignment</h4>
                <p>Cybersecurity · Friday</p>
              </div>
              <span className="priority low">Low</span>
            </div>
          </div>

          <div className="content-card progress-card">
            <h3>Study Progress</h3>

            <div className="progress-circle">
              <div>
                <strong>75%</strong>
                <span>Completed</span>
              </div>
            </div>

            <p>You're doing great! Keep up the good work.</p>
          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
