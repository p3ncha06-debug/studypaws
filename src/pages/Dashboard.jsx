
import { useEffect, useState } from "react";
import { getData, saveData } from "../utils/storage";
import "./Dashboard.css";

function Dashboard({
  onLogout,
  onTimer,
  onHistory,
  onPlanner,
  onPets,
}) {
  const [tasks, setTasks] = useState([]);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedPet, setSelectedPet] = useState("mochi");

  const petAnimals = {
    mochi: "🐰",
    mimi: "🐱",
    bobo: "🐻",
    kitsu: "🦊",
  };

  const petNames = {
    mochi: "Mochi",
    mimi: "Mimi",
    bobo: "Bobo",
    kitsu: "Kitsu",
  };

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // โหลดข้อมูล Dashboard จาก LocalStorage
  const loadDashboard = () => {
    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setTasks([]);
      setXp(0);
      setStreak(0);
      setSelectedPet("mochi");
      return;
    }

    const userId = currentUser.id;

    const allTasks = getData("tasks", []);
    const userTasks = allTasks.filter(
      (task) => task.userId === userId
    );

    setTasks(
      userTasks
        .map((task) => ({
          ...task,
          name: task.name || task.title,
          time: task.time || task.task_time,
        }))
        .sort((a, b) =>
          (a.date || "").localeCompare(b.date || "")
        )
    );

    const validPets = ["mochi", "mimi", "bobo", "kitsu"];

    const petId = currentUser.selectedPet;
    const savedPet = validPets.includes(petId)
      ? petId
      : "mochi";

    setSelectedPet(savedPet);

    const savedXP = Number(currentUser.xp) || 0;
    setXp(savedXP);

    const sessions = getData("study_sessions", []);

    const userSessions = sessions.filter(
      (session) => session.userId === userId
    );

    const sessionDates = new Set(
      userSessions.map((session) =>
        getDateKey(new Date(session.created_at || session.createdAt))
      )
    );

    let currentStreak = 0;
    const currentDate = new Date();

    if (!sessionDates.has(getDateKey(currentDate))) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    while (sessionDates.has(getDateKey(currentDate))) {
      currentStreak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    setStreak(currentStreak);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const today = new Date();
  const todayKey = getDateKey(today);

  const todayTasks = tasks.filter(
    (task) => task.date === todayKey
  );

  const completedTasks = todayTasks.filter(
    (task) => task.completed
  ).length;

  const progress =
    todayTasks.length > 0
      ? Math.round((completedTasks / todayTasks.length) * 100)
      : 0;

  const level = Math.floor(xp / 100) + 1;
  const currentXP = xp % 100;

  // ทำ Task สำเร็จและเพิ่ม XP
  const toggleTask = (taskId) => {
    const currentUser = getData("currentUser", null);

    if (!currentUser) return;

    const allTasks = getData("tasks", []);

    const taskIndex = allTasks.findIndex(
      (task) =>
        task.id === taskId &&
        task.userId === currentUser.id
    );

    if (taskIndex === -1) return;

    const task = allTasks[taskIndex];

    // ไม่ให้รับ XP ซ้ำ
    if (task.completed) return;

    const updatedTasks = [...allTasks];

    updatedTasks[taskIndex] = {
      ...task,
      completed: true,
    };

    const saved = saveData("tasks", updatedTasks);

    if (!saved) return;

    const newXP = (Number(currentUser.xp) || 0) + 10;

    const updatedUser = {
      ...currentUser,
      xp: newXP,
    };

    saveData("currentUser", updatedUser);

    const users = getData("users", []);

    const updatedUsers = users.map((user) =>
      user.id === currentUser.id
        ? { ...user, xp: newXP }
        : user
    );

    saveData("users", updatedUsers);

    setTasks((previousTasks) =>
      previousTasks.map((item) =>
        item.id === taskId
          ? { ...item, completed: true }
          : item
      )
    );

    setXp(newXP);
  };

  const handleLogout = () => {
    onLogout();
  };

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <button
          className="dashboard-logo"
          onClick={() => window.location.reload()}
        >
          🐾 StudyPaws
        </button>

        <div className="dashboard-nav-links">
          <a
            href="#"
            onClick={(event) => event.preventDefault()}
          >
            Dashboard
          </a>

          <button onClick={onPlanner}>Planner</button>
          <button onClick={onHistory}>History</button>
          <button onClick={onPets}>Pets 🐾</button>
          <button onClick={handleLogout}>Log out</button>
        </div>
      </nav>

      <main className="dashboard-content">
        <section className="welcome">
          <div>
            <p className="dashboard-small">GOOD TO SEE YOU 🐰</p>
            <h1>Ready to lock in?</h1>
            <p>Let's get some studying done today.</p>
          </div>

          <div className="streak">
            🔥
            <div>
              <strong>
                {streak} day{streak !== 1 ? "s" : ""} streak
              </strong>
              <span>
                {streak > 0
                  ? "Keep it going!"
                  : "Start your first session!"}
              </span>
            </div>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="buddy-card">
            <div className="buddy-header">
              <span>Your study buddy</span>
              <span>Lv. {level}</span>
            </div>

            <div className="buddy-animal">
              {petAnimals[selectedPet] || "🐰"}
            </div>

            <h2>{petNames[selectedPet] || "Mochi"}</h2>

            <p>
              {xp === 0
                ? "Ready to study with you!"
                : "You're doing great! Keep going! ✨"}
            </p>

            <div className="xp-text">
              <span>{currentXP} XP</span>
              <span>100 XP</span>
            </div>

            <div className="xp-bar">
              <div style={{ width: `${currentXP}%` }} />
            </div>
          </div>

          <div className="focus-card">
            <p className="card-label">FOCUS SESSION</p>
            <h2>25:00</h2>
            <p>Ready when you are.</p>
            <button onClick={onTimer}>Start focusing ✨</button>
          </div>
        </section>

        <section className="today-card">
          <div className="today-header">
            <div>
              <p className="card-label">TODAY</p>
              <h2>Study plan</h2>
            </div>

            <button className="add-task" onClick={onPlanner}>
              + Add task
            </button>
          </div>

          <div className="today-progress-row">
            <p className="today-progress">
              {completedTasks} / {todayTasks.length} tasks completed
            </p>
            <span>{progress}%</span>
          </div>

          <div className="today-progress-bar">
            <div style={{ width: `${progress}%` }} />
          </div>

          {todayTasks.length === 0 ? (
            <div className="empty-today">
              <div>🐰</div>
              <h3>No tasks for today</h3>
              <p>Go add something to your study plan!</p>
              <button onClick={onPlanner}>Open Planner ✨</button>
            </div>
          ) : (
            todayTasks.map((task) => (
              <div className="task" key={task.id}>
                <div
                  className={
                    task.completed
                      ? "task-check completed"
                      : "task-check"
                  }
                  onClick={() => toggleTask(task.id)}
                >
                  {task.completed && "✓"}
                </div>

                <div
                  className={
                    task.completed
                      ? "task-info completed"
                      : "task-info"
                  }
                >
                  <h3>{task.name}</h3>
                  <p>{task.time}</p>
                </div>

                <span>{task.icon}</span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
