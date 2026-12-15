
import { useState, useEffect, useCallback } from "react";
import { getData, saveData, createId } from "../utils/storage";
import "./Planner.css";

function Planner({ onBack, onHistory }) {
  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = new Date();

  const startOfWeek = new Date(today);
  const dayOfWeek = today.getDay();

  startOfWeek.setDate(
    today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)
  );

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + index);

    return {
      name: date
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase(),
      number: date.getDate(),
      dateKey: getDateKey(date),
    };
  });

  const [selectedDay, setSelectedDay] = useState(getDateKey(today));
  const [showForm, setShowForm] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskTime, setTaskTime] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadTasks = useCallback(() => {
    setLoading(true);
    setErrorMessage("");

    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setErrorMessage("Please log in to view your tasks.");
      setTasks([]);
      setLoading(false);
      return;
    }

    const allTasks = getData("tasks", []);

    const userTasks = allTasks
      .filter((task) => task.userId === currentUser.id)
      .map((task) => ({
        ...task,
        name: task.name || task.title || "",
        time: task.time || task.task_time || "No time set",
        icon: task.icon || "📝",
        completed: Boolean(task.completed),
      }))
      .sort((a, b) => {
        return (a.createdAt || "").localeCompare(b.createdAt || "");
      });

    setTasks(userTasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const resetForm = () => {
    setTaskName("");
    setTaskTime("");
    setShowForm(false);
    setEditingTask(null);
  };

  const addTask = () => {
    if (!taskName.trim() || saving) return;

    setSaving(true);
    setErrorMessage("");

    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setErrorMessage("Please log in before adding a task.");
      setSaving(false);
      return;
    }

    const allTasks = getData("tasks", []);

    const newTask = {
      id: createId(),
      userId: currentUser.id,
      title: taskName.trim(),
      name: taskName.trim(),
      date: selectedDay,
      task_time: taskTime.trim() || "No time set",
      time: taskTime.trim() || "No time set",
      icon: "📝",
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const success = saveData("tasks", [...allTasks, newTask]);

    if (!success) {
      setErrorMessage("Could not save your task. Please try again.");
      setSaving(false);
      return;
    }

    setTasks((prev) => [...prev, newTask]);

    resetForm();
    setSaving(false);
  };

  const startEditTask = (task) => {
    setEditingTask(task);
    setTaskName(task.name);
    setTaskTime(task.time === "No time set" ? "" : task.time);
    setShowForm(false);
    setErrorMessage("");
  };

  const saveEditTask = () => {
    if (!taskName.trim() || saving || !editingTask) return;

    setSaving(true);
    setErrorMessage("");

    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setErrorMessage("Please log in before editing a task.");
      setSaving(false);
      return;
    }

    const allTasks = getData("tasks", []);

    const updatedTasks = allTasks.map((task) => {
      if (
        task.id === editingTask.id &&
        task.userId === currentUser.id
      ) {
        return {
          ...task,
          title: taskName.trim(),
          name: taskName.trim(),
          task_time: taskTime.trim() || "No time set",
          time: taskTime.trim() || "No time set",
        };
      }

      return task;
    });

    const success = saveData("tasks", updatedTasks);

    if (!success) {
      setErrorMessage("Could not update your task. Please try again.");
      setSaving(false);
      return;
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === editingTask.id
          ? {
              ...task,
              name: taskName.trim(),
              title: taskName.trim(),
              time: taskTime.trim() || "No time set",
              task_time: taskTime.trim() || "No time set",
            }
          : task
      )
    );

    resetForm();
    setSaving(false);
  };

  const cancelEdit = () => {
    resetForm();
    setErrorMessage("");
  };

  const toggleTask = (taskId) => {
    const currentUser = getData("currentUser", null);
    if (!currentUser) return;

    const allTasks = getData("tasks", []);

    const targetTask = allTasks.find(
      (task) =>
        task.id === taskId &&
        task.userId === currentUser.id
    );

    if (!targetTask) return;

    const updatedTasks = allTasks.map((task) =>
      task.id === taskId && task.userId === currentUser.id
        ? { ...task, completed: !task.completed }
        : task
    );

    const success = saveData("tasks", updatedTasks);

    if (!success) {
      setErrorMessage("Could not update the task. Please try again.");
      return;
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const deleteTask = (taskId) => {
    setErrorMessage("");

    const currentUser = getData("currentUser", null);
    if (!currentUser) return;

    const allTasks = getData("tasks", []);

    const updatedTasks = allTasks.filter(
      (task) =>
        !(
          task.id === taskId &&
          task.userId === currentUser.id
        )
    );

    const success = saveData("tasks", updatedTasks);

    if (!success) {
      setErrorMessage("Could not delete the task. Please try again.");
      return;
    }

    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const selectedTasks = tasks.filter(
    (task) => task.date === selectedDay
  );

  return (
    <div className="planner-page">
      <nav className="planner-nav">
        <button className="planner-logo" onClick={onBack}>
          🐾 StudyPaws
        </button>

        <div className="planner-nav-links">
          <button onClick={onBack}>Dashboard</button>
          <button onClick={onHistory}>History</button>
          <button className="planner-current">Planner</button>
        </div>
      </nav>

      <main className="planner-content">
        <div className="planner-heading">
          <p>PLAN YOUR STUDY ARC ✨</p>
          <h1>My Planner</h1>
          <span>Let's get stuff done, bestie. 📚</span>
        </div>

        <section className="planner-card">
          <div className="planner-card-header">
            <div>
              <p>THIS WEEK</p>
              <h2>Study plan</h2>
            </div>

            {!editingTask && (
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setErrorMessage("");
                }}
              >
                + Add task
              </button>
            )}
          </div>

          {showForm && !editingTask && (
            <div className="task-form">
              <input
                type="text"
                placeholder="What do you need to study?"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
              />

              <input
                type="text"
                placeholder="Time e.g. 16:00 — 17:00"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
              />

              <button onClick={addTask} disabled={saving}>
                {saving ? "Adding..." : "Add task ✨"}
              </button>
            </div>
          )}

          {editingTask && (
            <div className="task-form">
              <input
                type="text"
                placeholder="Task name"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
              />

              <input
                type="text"
                placeholder="Time"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
              />

              <button onClick={saveEditTask} disabled={saving}>
                {saving ? "Saving..." : "Save changes ✨"}
              </button>

              <button onClick={cancelEdit}>Cancel</button>
            </div>
          )}

          {errorMessage && (
            <p role="alert" style={{ color: "#c0392b", margin: "12px 0" }}>
              {errorMessage}
            </p>
          )}

          <div className="planner-days">
            {weekDays.map((day) => (
              <div
                key={day.dateKey}
                className={`planner-day ${
                  selectedDay === day.dateKey ? "active" : ""
                }`}
                onClick={() => setSelectedDay(day.dateKey)}
              >
                <span>{day.name}</span>
                <strong>{day.number}</strong>
              </div>
            ))}
          </div>

          <div className="planner-tasks">
            {loading ? (
              <div className="empty-planner">
                <p>Loading your tasks... 🐰</p>
              </div>
            ) : selectedTasks.length === 0 ? (
              <div className="empty-planner">
                <p>No tasks for this day 🐰</p>
                <span>Add something to your study plan!</span>
              </div>
            ) : (
              selectedTasks.map((task) => (
                <div className="planner-task" key={task.id}>
                  <div
                    className={`planner-check ${
                      task.completed ? "completed" : ""
                    }`}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.completed && "✓"}
                  </div>

                  <div
                    className={
                      task.completed
                        ? "planner-task-info completed"
                        : "planner-task-info"
                    }
                  >
                    <h3>{task.name}</h3>
                    <p>
                      {task.time} · {task.icon}
                    </p>
                  </div>

                  <button
                    className="edit-task"
                    onClick={() => startEditTask(task)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-task"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Planner;
