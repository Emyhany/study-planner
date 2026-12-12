import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../ThemeContext";

import {
  ListTodo,
  CalendarDays,
  Clock,
  CheckCircle2,
  Sun,
  Moon,
  Plus,
  X,
  Trash2,
  Pencil,
  Paperclip,
  Download,
  FileText
} from "lucide-react";

import { Link } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Tasks() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attachments, setAttachments] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [taskErrors, setTaskErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [uploadingTaskId, setUploadingTaskId] = useState(null);
  const [attachmentErrors, setAttachmentErrors] = useState({});

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course_id: "",
    due_date: "",
    priority: "medium"
  });

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // Fetch tasks, courses, and attachments
  useEffect(() => {
    async function fetchData() {
      try {
        const [tasksResponse, coursesResponse] = await Promise.all([
          axios.get("http://localhost:3000/api/v1/tasks", config),
          axios.get("http://localhost:3000/api/v1/courses", config)
        ]);

        const fetchedTasks = tasksResponse.data.data;

        setTasks(fetchedTasks);
        setCourses(coursesResponse.data.data);

        const attachmentResponses = await Promise.all(
          fetchedTasks.map(task =>
            axios.get(
              `http://localhost:3000/api/v1/attachments/${task.id}`,
              config
            ).catch(err => {
              console.error(
                `Attachments error for task ${task.id}:`,
                err
              );

              return { data: { data: [] } };
            })
          )
        );

        const attachmentMap = {};

        fetchedTasks.forEach((task, index) => {
          attachmentMap[task.id] =
            attachmentResponses[index].data.data || [];
        });

        setAttachments(attachmentMap);

      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load tasks. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    task => task.status?.toLowerCase() === "pending"
  ).length;

  const inProgressTasks = tasks.filter(
    task => task.status?.toLowerCase() === "in_progress"
  ).length;

  const completedTasks = tasks.filter(
    task => task.status?.toLowerCase() === "completed"
  ).length;

  function formatDate(date) {
    if (!date) return "Not specified";

    const formattedDate = new Date(date);
    const year = formattedDate.getFullYear();
    const month = String(formattedDate.getMonth() + 1).padStart(2, "0");
    const day = String(formattedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Real-time Validation
  function validateTaskField(field, value) {
    let message = "";

    if (field === "title" && !value.trim()) {
      message = "Task title is required.";
    }

    if (field === "due_date" && !value) {
      message = "Due date is required.";
    }

    setTaskErrors(previous => ({
      ...previous,
      [field]: message
    }));

    return !message;
  }

  function validateTaskForm() {
    const titleValid = validateTaskField("title", formData.title);
    const dateValid = validateTaskField("due_date", formData.due_date);

    return titleValid && dateValid;
  }

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));

    if (taskErrors[name]) {
      validateTaskField(name, value);
    }
  }

  function resetForm() {
    setFormData({
      title: "",
      description: "",
      course_id: "",
      due_date: "",
      priority: "medium"
    });

    setEditingTaskId(null);
    setFormError("");
    setTaskErrors({});
    setShowForm(false);
  }

  // Add Task
  async function handleAddTask(e) {
    e.preventDefault();
    setFormError("");

    if (!validateTaskForm()) return;

    try {
      setSaving(true);

      const response = await axios.post(
        "http://localhost:3000/api/v1/tasks",
        {
          ...formData,
          course_id: formData.course_id
            ? Number(formData.course_id)
            : null
        },
        config
      );

      const selectedCourse = courses.find(
        course => course.id === Number(formData.course_id)
      );

      const newTask = {
        ...response.data.data,
        course_name: selectedCourse?.name || null
      };

      setTasks(previousTasks =>
        [...previousTasks, newTask].sort(
          (a, b) => new Date(a.due_date) - new Date(b.due_date)
        )
      );

      setAttachments(previous => ({
        ...previous,
        [newTask.id]: []
      }));

      resetForm();

    } catch (err) {
      console.error("Add task error:", err);

      setFormError(
        err.response?.data?.message ||
        "Failed to add task. Please try again."
      );

    } finally {
      setSaving(false);
    }
  }

  // Edit Task
  function handleEditTask(task) {
    setEditingTaskId(task.id);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      course_id: task.course_id ? String(task.course_id) : "",
      due_date: formatDate(task.due_date),
      priority: (task.priority || "medium").toLowerCase()
    });

    setFormError("");
    setTaskErrors({});
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Update Task
  async function handleUpdateTask(e) {
    e.preventDefault();
    setFormError("");

    if (!validateTaskForm()) return;

    try {
      setSaving(true);

      const currentTask = tasks.find(
        task => task.id === editingTaskId
      );

      await axios.put(
        `http://localhost:3000/api/v1/tasks/${editingTaskId}`,
        {
          ...formData,
          course_id: formData.course_id
            ? Number(formData.course_id)
            : null,
          status: currentTask?.status || "pending"
        },
        config
      );

      const selectedCourse = courses.find(
        course => course.id === Number(formData.course_id)
      );

      setTasks(previousTasks =>
        previousTasks
          .map(task =>
            task.id === editingTaskId
              ? {
                  ...task,
                  ...formData,
                  course_id: formData.course_id
                    ? Number(formData.course_id)
                    : null,
                  course_name: selectedCourse?.name || null
                }
              : task
          )
          .sort(
            (a, b) => new Date(a.due_date) - new Date(b.due_date)
          )
      );

      resetForm();

    } catch (err) {
      console.error("Update task error:", err);

      setFormError(
        err.response?.data?.message ||
        "Failed to update task. Please try again."
      );

    } finally {
      setSaving(false);
    }
  }

  // Delete Task
  async function handleDeleteTask(taskId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://localhost:3000/api/v1/tasks/${taskId}`,
        config
      );

      setTasks(previousTasks =>
        previousTasks.filter(task => task.id !== taskId)
      );

      setAttachments(previous => {
        const updated = { ...previous };
        delete updated[taskId];
        return updated;
      });

    } catch (err) {
      console.error("Delete task error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to delete task."
      );
    }
  }

  // Change Task Status
  async function handleStatusChange(taskId, newStatus) {
    try {
      await axios.patch(
        `http://localhost:3000/api/v1/tasks/${taskId}/status`,
        { status: newStatus },
        config
      );

      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === taskId
            ? { ...task, status: newStatus }
            : task
        )
      );

    } catch (err) {
      console.error("Update status error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to update task status."
      );
    }
  }

  // Upload Attachment
  async function handleUploadAttachment(taskId, e) {
    const file = e.target.files[0];

    if (!file) return;

    const data = new FormData();
    data.append("file", file);

    setUploadingTaskId(taskId);

    setAttachmentErrors(previous => ({
      ...previous,
      [taskId]: ""
    }));

    try {
      const response = await axios.post(
        `http://localhost:3000/api/v1/attachments/${taskId}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      const newAttachment = response.data.data;

      setAttachments(previous => ({
        ...previous,
        [taskId]: [
          ...(previous[taskId] || []),
          newAttachment
        ]
      }));

    } catch (err) {
      console.error("Upload attachment error:", err);

      setAttachmentErrors(previous => ({
        ...previous,
        [taskId]:
          err.response?.data?.message ||
          "Failed to upload attachment."
      }));

    } finally {
      setUploadingTaskId(null);
      e.target.value = "";
    }
  }

  // Download Attachment
  async function handleDownloadAttachment(attachment) {
    try {
      const response = await axios.get(
        `http://localhost:3000/api/v1/attachments/download/${attachment.id}`,
        {
          ...config,
          responseType: "blob"
        }
      );

      const blob = new Blob([response.data]);
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", attachment.file_name);

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);

    } catch (err) {
      console.error("Download attachment error:", err);
      alert("Failed to download attachment.");
    }
  }

  // Delete Attachment
  async function handleDeleteAttachment(taskId, attachmentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attachment?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://localhost:3000/api/v1/attachments/${attachmentId}`,
        config
      );

      setAttachments(previous => ({
        ...previous,
        [taskId]: (previous[taskId] || []).filter(
          attachment => attachment.id !== attachmentId
        )
      }));

    } catch (err) {
      console.error("Delete attachment error:", err);
      alert(
        err.response?.data?.message ||
        "Failed to delete attachment."
      );
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "11px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: darkMode ? "#252b3b" : "#ffffff",
    color: darkMode ? "#ffffff" : "#222222",
    marginTop: "6px",
    boxSizing: "border-box"
  };

  const statusStyle = {
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: darkMode ? "#252b3b" : "#ffffff",
    color: darkMode ? "#ffffff" : "#222222",
    cursor: "pointer"
  };

  const smallButtonStyle = {
    border: "none",
    borderRadius: "7px",
    padding: "7px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  };

  return (
    <div className={`dashboard-container ${darkMode ? "dark-theme" : ""}`}>

      <aside className="sidebar">
        <h2 className="logo">StudyPlanner.</h2>

        <p className="menu-title">MENU</p>

        <nav>
          <Link to="/" className="nav-item">Dashboard</Link>
          <Link to="/courses" className="nav-item">My Courses</Link>
          <Link to="/tasks" className="nav-item active">My Tasks</Link>
          <Link to="/calendar" className="nav-item">Calendar</Link>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused. Keep learning.</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>My Tasks</h2>
            <p>Organize your assignments and study activities.</p>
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
            <h1>My Tasks 📝</h1>
            <p>Keep track of your deadlines and progress.</p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setEditingTaskId(null);
                setFormData({
                  title: "",
                  description: "",
                  course_id: "",
                  due_date: "",
                  priority: "medium"
                });
                setFormError("");
                setTaskErrors({});
                setShowForm(true);
              }
            }}
            style={{
              padding: "12px 18px",
              borderRadius: "8px",
              border: "none",
              background: "#6c63ff",
              color: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add New Task"}
          </button>
        </section>

        {showForm && (
          <section
            className="content-card"
            style={{ marginBottom: "25px", padding: "22px" }}
          >
            <h3>{editingTaskId ? "Edit Task" : "Add New Task"}</h3>

            <form
              noValidate
              onSubmit={editingTaskId ? handleUpdateTask : handleAddTask}
            >

              <div style={{ marginTop: "15px" }}>
                <label htmlFor="task-title">Task Title *</label>

                <input
                  id="task-title"
                  style={inputStyle}
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  value={formData.title}
                  onChange={handleInputChange}
                  onBlur={() => validateTaskField("title", formData.title)}
                  aria-invalid={!!taskErrors.title}
                  aria-describedby={
                    taskErrors.title ? "task-title-error" : undefined
                  }
                  required
                />

                {taskErrors.title && (
                  <p
                    id="task-title-error"
                    className="auth-error"
                    role="alert"
                  >
                    {taskErrors.title}
                  </p>
                )}
              </div>

              <div style={{ marginTop: "15px" }}>
                <label>Description</label>

                <textarea
                  style={inputStyle}
                  name="description"
                  placeholder="Enter task description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>

              <div style={{ marginTop: "15px" }}>
                <label>Course</label>

                <select
                  style={inputStyle}
                  name="course_id"
                  value={formData.course_id}
                  onChange={handleInputChange}
                >
                  <option value="">Select a course (optional)</option>

                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: "15px" }}>
                <label htmlFor="task-due-date">Due Date *</label>

                <input
                  id="task-due-date"
                  style={inputStyle}
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleInputChange}
                  onBlur={() =>
                    validateTaskField("due_date", formData.due_date)
                  }
                  aria-invalid={!!taskErrors.due_date}
                  aria-describedby={
                    taskErrors.due_date ? "task-date-error" : undefined
                  }
                  required
                />

                {taskErrors.due_date && (
                  <p
                    id="task-date-error"
                    className="auth-error"
                    role="alert"
                  >
                    {taskErrors.due_date}
                  </p>
                )}
              </div>

              <div style={{ marginTop: "15px" }}>
                <label>Priority</label>

                <select
                  style={inputStyle}
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {formError && (
                <p style={{ color: "red", marginTop: "12px" }}>
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{
                  marginTop: "20px",
                  padding: "12px 22px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#6c63ff",
                  color: "white",
                  cursor: "pointer"
                }}
              >
                {saving
                  ? "Saving..."
                  : editingTaskId
                    ? "Update Task"
                    : "Save Task"}
              </button>

              {editingTaskId && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    marginTop: "20px",
                    marginLeft: "10px",
                    padding: "12px 22px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    background: "transparent",
                    color: darkMode ? "white" : "#333",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
              )}

            </form>
          </section>
        )}

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple"><ListTodo /></div>
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
            <span>All your tasks</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
            <span>Waiting to be completed</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><CalendarDays /></div>
            <p>In Progress</p>
            <h2>{inProgressTasks}</h2>
            <span>Currently working on</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle2 /></div>
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <span>Great job!</span>
          </div>

        </section>

        <section className="content-card">

          <div className="card-heading">
            <h3>All Tasks</h3>
          </div>

          {loading && <p>Loading tasks...</p>}

          {error && <p style={{ color: "red" }}>{error}</p>}

          {!loading && !error && tasks.length === 0 && (
            <p>No tasks found. Your tasks will appear here.</p>
          )}

          {!loading && !error && tasks.map(task => (
            <div
              className="task-item"
              key={task.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                flexWrap: "wrap"
              }}
            >

              <div className="task-check"></div>

              <div style={{ flex: 1, minWidth: "180px" }}>
                <h4>{task.title}</h4>

                <p>
                  {task.course_name || `Course ID: ${task.course_id || "N/A"}`}
                  {" · Due: "}
                  {formatDate(task.due_date)}
                </p>

                {task.description && <p>{task.description}</p>}
              </div>

              <span className={`priority ${(task.priority || "low").toLowerCase()}`}>
                {task.priority}
              </span>

              <select
                style={statusStyle}
                value={(task.status || "pending").toLowerCase()}
                onChange={e => handleStatusChange(task.id, e.target.value)}
                title="Change Task Status"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>

              <button
                onClick={() => handleEditTask(task)}
                title="Edit Task"
                style={{
                  ...smallButtonStyle,
                  background: "#e8e7ff",
                  color: "#554bd9"
                }}
              >
                <Pencil size={18} />
              </button>

              <button
                onClick={() => handleDeleteTask(task.id)}
                title="Delete Task"
                style={{
                  ...smallButtonStyle,
                  background: "#ffe5e5",
                  color: "#d93025"
                }}
              >
                <Trash2 size={18} />
              </button>

              {/* Attachments Section */}
              <div
                style={{
                  width: "100%",
                  marginTop: "8px",
                  padding: "12px",
                  borderRadius: "8px",
                  background: darkMode ? "#252b3b" : "#f7f7fc"
                }}
              >
                <h4
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    marginBottom: "12px"
                  }}
                >
                  <Paperclip size={17} />
                  Attachments
                </h4>

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "9px 13px",
                    borderRadius: "7px",
                    background: "#6c63ff",
                    color: "white",
                    cursor: uploadingTaskId === task.id
                      ? "not-allowed"
                      : "pointer",
                    opacity: uploadingTaskId === task.id ? 0.6 : 1
                  }}
                >
                  <Plus size={16} />

                  {uploadingTaskId === task.id
                    ? "Uploading..."
                    : "Upload File"}

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
                    disabled={uploadingTaskId === task.id}
                    onChange={e => handleUploadAttachment(task.id, e)}
                    style={{ display: "none" }}
                  />
                </label>

                <p
                  style={{
                    fontSize: "12px",
                    color: darkMode ? "#bbb" : "#777",
                    marginTop: "7px"
                  }}
                >
                  PDF, Word, PowerPoint, JPG or PNG — Max 10 MB
                </p>

                {attachmentErrors[task.id] && (
                  <p style={{ color: "red", fontSize: "13px" }}>
                    {attachmentErrors[task.id]}
                  </p>
                )}

                <div style={{ marginTop: "12px" }}>

                  {(attachments[task.id] || []).length === 0 ? (
                    <p style={{ fontSize: "13px", color: darkMode ? "#bbb" : "#777" }}>
                      No attachments yet.
                    </p>
                  ) : (
                    (attachments[task.id] || []).map(attachment => (
                      <div
                        key={attachment.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                          padding: "9px",
                          marginTop: "7px",
                          borderRadius: "7px",
                          background: darkMode ? "#30384c" : "#ffffff"
                        }}
                      >
                        <FileText size={18} color="#6c63ff" />

                        <span
                          style={{
                            flex: 1,
                            minWidth: "120px",
                            fontSize: "13px",
                            overflowWrap: "anywhere"
                          }}
                        >
                          {attachment.file_name}
                        </span>

                        <button
                          onClick={() => handleDownloadAttachment(attachment)}
                          title="Download File"
                          style={{
                            ...smallButtonStyle,
                            background: "#e4f4ff",
                            color: "#1675ad"
                          }}
                        >
                          <Download size={17} />
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteAttachment(task.id, attachment.id)
                          }
                          title="Delete Attachment"
                          style={{
                            ...smallButtonStyle,
                            background: "#ffe5e5",
                            color: "#d93025"
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ))
                  )}

                </div>
              </div>

            </div>
          ))}

        </section>

      </main>
    </div>
  );
}

export default Tasks;