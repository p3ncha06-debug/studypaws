
import { useEffect, useState } from "react";
import { getData } from "../utils/storage";
import "./History.css";

function History({ onBack, onPlanner }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const loadSessions = () => {
      try {
        const currentUser = getData("currentUser", null);

        if (!currentUser) {
          setSessions([]);
          return;
        }

        const allSessions = getData("study_sessions", []);

        const userSessions = allSessions
          .filter((session) => session.userId === currentUser.id)
          .map((session) => {
            const createdAt = session.createdAt || session.created_at;
            const date = new Date(createdAt);

            return {
              id: session.id,
              minutes: Number(session.minutes || session.duration || 0),
              date: date.toLocaleDateString(),
              time: date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              created_at: createdAt,
            };
          })
          .filter(
            (session) =>
              session.created_at &&
              !Number.isNaN(new Date(session.created_at).getTime())
          )
          .sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          );

        setSessions(userSessions);
      } catch (error) {
        console.error("Error loading sessions:", error);
        setSessions([]);
      } finally {
        setLoading(false);
      }
    };

    loadSessions();
  }, []);

  const totalMinutes = sessions.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const sessionDates = [
    ...new Set(
      sessions.map((session) =>
        getDateKey(new Date(session.created_at))
      )
    ),
  ];

  // นับ streak โดยอนุญาตให้วันที่ล่าสุดเป็นวันนี้หรือเมื่อวาน
  const currentDate = new Date();
  const todayKey = getDateKey(currentDate);
  const yesterday = new Date(currentDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday);

  let streak = 0;

  if (
    sessionDates.includes(todayKey) ||
    sessionDates.includes(yesterdayKey)
  ) {
    const streakDate = new Date(
      sessionDates.includes(todayKey) ? currentDate : yesterday
    );

    while (sessionDates.includes(getDateKey(streakDate))) {
      streak++;
      streakDate.setDate(streakDate.getDate() - 1);
    }
  }

  const dailyStats = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getDateKey(date);

    const dayMinutes = sessions
      .filter(
        (session) =>
          getDateKey(new Date(session.created_at)) === dateKey
      )
      .reduce((total, session) => total + session.minutes, 0);

    return {
      dateKey,
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      date: date.getDate(),
      minutes: dayMinutes,
    };
  });

  const maxDailyMinutes = Math.max(
    ...dailyStats.map((day) => day.minutes),
    60
  );

  return (
    <div className="history-page">
      <nav className="history-nav">
        <button className="history-logo" onClick={onBack}>
          🐾 StudyPaws
        </button>

        <div className="history-nav-links">
          <button onClick={onBack}>Dashboard</button>
          <button onClick={onPlanner}>Planner</button>
          <button>History</button>
        </div>
      </nav>

      <main className="history-content">
        <div className="history-heading">
          <p>YOUR STUDY JOURNEY ✨</p>
          <h1>Study History</h1>
          <span>Look how much you've been cooking! 🔥</span>
        </div>

        {loading ? (
          <p>Loading your study history... 🐰</p>
        ) : (
          <>
            <section className="history-stats">
              <div className="stat-card">
                <span>⏱️</span>
                <strong>
                  {hours > 0 ? `${hours}h ` : ""}
                  {minutes}m
                </strong>
                <p>Total focus time</p>
              </div>

              <div className="stat-card">
                <span>📚</span>
                <strong>{sessions.length}</strong>
                <p>Sessions completed</p>
              </div>

              <div className="stat-card">
                <span>🔥</span>
                <strong>{streak} days</strong>
                <p>Current streak</p>
              </div>
            </section>

            <section className="history-chart">
              <div className="history-list-header">
                <p>THIS WEEK</p>
                <h2>Your focus activity</h2>
              </div>

              <div className="weekly-chart">
                {dailyStats.map((day) => {
                  const height =
                    day.minutes === 0
                      ? 8
                      : Math.max(
                          12,
                          (day.minutes / maxDailyMinutes) * 160
                        );

                  return (
                    <div className="chart-day" key={day.dateKey}>
                      <span className="chart-minutes">
                        {day.minutes > 0 ? `${day.minutes}m` : ""}
                      </span>

                      <div className="chart-bar-area">
                        <div
                          className="chart-bar"
                          style={{ height: `${height}px` }}
                        />
                      </div>

                      <strong>{day.day}</strong>
                      <small>{day.date}</small>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="history-list">
              <div className="history-list-header">
                <p>RECENT SESSIONS</p>
                <h2>Your focus sessions</h2>
              </div>

              {sessions.length === 0 ? (
                <div className="empty-history">
                  <p>ยังไม่มี study session เลย 🐰</p>
                  <span>
                    ไปโฟกัสสักรอบ แล้วประวัติจะมาอยู่ตรงนี้!
                  </span>
                </div>
              ) : (
                sessions.map((session) => (
                  <div className="history-item" key={session.id}>
                    <div className="history-icon">📚</div>

                    <div className="history-info">
                      <h3>Focus Session</h3>
                      <p>
                        {session.date} · {session.time}
                      </p>
                    </div>

                    <strong>{session.minutes} min</strong>
                  </div>
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default History;
