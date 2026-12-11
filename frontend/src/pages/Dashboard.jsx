
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";

import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  ListTodo,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Sun,
  Moon,
  Clock
} from "lucide-react";

import { Link } from "react-router-dom";
import axios from "axios";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import "../App.css";

const CHART_COLORS = ["#22c55e", "#3b82f6", "#f59e0b"];

function Dashboard() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [notifications, setNotifications] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // Fetch Dashboard Data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          notificationsResponse,
          tasksResponse,
          coursesResponse
        ] = await Promise.all([
          axios.get(
            "http://localhost:3000/api/v1/notifications",
            config
          ),
          axios.get(
            "http://localhost:3000/api/v1/tasks",
            config
          ),
          axios.get(
            "http://localhost:3000/api/v1/courses",
            config
          )
        ]);

        setNotifications(notificationsResponse.data.data || []);
        setTasks(tasksResponse.data.data || []);
        setCourses(coursesResponse.data.data || []);

      } catch (error) {
        console.error("Dashboard data error:", error);
        setDashboardError("Failed to load dashboard data.");
      } finally {
        setLoadingNotifications(false);
        setLoadingDashboard(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Dashboard Statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    task => task.status?.toLowerCase() === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    task => task.status?.toLowerCase() === "pending"
  ).length;

  const inProgressTasks = tasks.filter(
    task => task.status?.toLowerCase() === "in_progress"
  ).length;

  const progressPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Notifications
  const unreadCount = notifications.filter(
    notification => !notification.is_read
  ).length;

  // Upcoming Tasks
  const upcomingTasks = [...tasks]
    .filter(
      task =>
        task.status?.toLowerCase() !== "completed" &&
        task.due_date
    )
    .sort(
      (a, b) =>
        new Date(a.due_date) - new Date(b.due_date)
    )
    .slice(0, 4);

  // Task Status Chart
  const taskChartData = [
    { name: "Completed", value: completedTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Pending", value: pendingTasks }
  ].filter(item => item.value > 0);

  // Tasks Per Course Chart
  const courseTaskData = courses
    .map(course => ({
      name: course.name,
      tasks: tasks.filter(
        task => Number(task.course_id) === Number(course.id)
      ).length
    }))
    .filter(course => course.tasks > 0)
    .slice(0, 6);

  // Mark Notification As Read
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
      console.error(
        "Mark notification as read error:",
        error.message
      );
    }
  };

  // Format Date
  const formatDate = (date) => {
    const taskDate = new Date(date);

    if (Number.isNaN(taskDate.getTime())) {
      return "Date unavailable";
    }

    return taskDate.toLocaleDateString();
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

        {/* Topbar */}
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
                <span
                  style={{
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
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </div>

            <div className="avatar">E</div>

          </div>
        </header>

        {/* Notifications */}
        <section
          style={{
            marginBottom: "25px",
            display: "flex",
            flexDirection: "column",
            gap: "12px"
          }}
        >

          {loadingNotifications ? (
            <p>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <div className="deadline-alert">
              <div className="deadline-alert-icon">
                <Bell size={22} />
              </div>

              <div className="deadline-alert-text">
                <h3>No Upcoming Deadlines</h3>
                <p>
                  You don't have any tasks due within the next 3 days.
                </p>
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
                      onClick={() =>
                        handleMarkAsRead(notification.id)
                      }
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

        {/* Welcome */}
        <section className="welcome-section">
          <div>
            <h1>Good morning, Student! 👋</h1>
            <p>Let's make today productive and successful.</p>
          </div>

          <Link to="/tasks" className="add-task-btn">
            <Plus size={18} /> Add New Task
          </Link>
        </section>

        {dashboardError && (
          <p style={{ color: "#ef4444", marginBottom: "15px" }}>
            {dashboardError}
          </p>
        )}

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen />
            </div>
            <p>Total Courses</p>
            <h2>
              {loadingDashboard ? "..." : courses.length}
            </h2>
            <span>Active courses</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <ListTodo />
            </div>
            <p>Total Tasks</p>
            <h2>
              {loadingDashboard ? "..." : totalTasks}
            </h2>
            <span>{pendingTasks} pending tasks</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 />
            </div>
            <p>Completed Tasks</p>
            <h2>
              {loadingDashboard ? "..." : completedTasks}
            </h2>
            <span>Great progress!</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <p>In Progress Tasks</p>
            <h2>
              {loadingDashboard ? "..." : inProgressTasks}
            </h2>
            <span>Currently working on</span>
          </div>

        </section>

        {/* Upcoming Tasks and Progress */}
        <section className="content-grid">

          <div className="content-card">
            <div className="card-heading">
              <h3>Upcoming Tasks</h3>

              <Link to="/tasks">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            {loadingDashboard ? (
              <p>Loading tasks...</p>
            ) : upcomingTasks.length === 0 ? (
              <p>No upcoming tasks available.</p>
            ) : (
              upcomingTasks.map(task => {
                const course = courses.find(
                  item =>
                    Number(item.id) === Number(task.course_id)
                );

                const priority = (
                  task.priority || "medium"
                ).toLowerCase();

                return (
                  <div className="task-item" key={task.id}>
                    <div className="task-check"></div>

                    <div>
                      <h4>{task.title}</h4>
                      <p>
                        {task.course_name ||
                          course?.name ||
                          "No course"}{" "}
                        · {formatDate(task.due_date)}
                      </p>
                    </div>

                    <span className={`priority ${priority}`}>
                      {task.priority || "Medium"}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="content-card progress-card">
            <h3>Task Progress</h3>

            <div
              className="progress-circle"
              style={{
                background: `conic-gradient(#6c63ff ${progressPercentage}%, #e5e7eb ${progressPercentage}%)`
              }}
            >
              <div>
                <strong>
                  {loadingDashboard ? "..." : `${progressPercentage}%`}
                </strong>
                <span>Completed</span>
              </div>
            </div>

            <p>
              {completedTasks} out of {totalTasks} tasks completed.
            </p>
          </div>

        </section>

        {/* Charts */}
        <section
          className="content-grid"
          style={{ marginTop: "25px" }}
        >

          {/* Task Status Pie Chart */}
          <div className="content-card">
            <h3>Tasks Overview</h3>

            {loadingDashboard ? (
              <p>Loading chart...</p>
            ) : taskChartData.length === 0 ? (
              <p>No task data available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={taskChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {taskChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Tasks Per Course Bar Chart */}
          <div className="content-card">
            <h3>Tasks Per Course</h3>

            {loadingDashboard ? (
              <p>Loading chart...</p>
            ) : courseTaskData.length === 0 ? (
              <p>No course task data available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={courseTaskData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={darkMode ? "#444" : "#e5e7eb"}
                  />

                  <XAxis
                    dataKey="name"
                    tick={{ fill: darkMode ? "#fff" : "#555", fontSize: 11 }}
                    angle={-15}
                    textAnchor="end"
                    height={65}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: darkMode ? "#fff" : "#555" }}
                  />

                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="tasks"
                    name="Number of Tasks"
                    fill="#6c63ff"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
