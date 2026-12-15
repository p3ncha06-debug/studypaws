
import { useState, useEffect, useRef, useCallback } from "react";
import { getData, saveData } from "../utils/storage";
import MusicPlayer from "./MusicPlayer";
import "./Timer.css";

function Timer({ onBack, onPlanner, onHistory, onPets }) {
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

  const [selectedMinutes, setSelectedMinutes] = useState(() => {
    return Number(localStorage.getItem("timerMinutes")) || 25;
  });

  const [seconds, setSeconds] = useState(() => {
    const endTime = Number(localStorage.getItem("timerEndTime")) || 0;

    if (endTime > Date.now()) {
      return Math.ceil((endTime - Date.now()) / 1000);
    }

    return (Number(localStorage.getItem("timerMinutes")) || 25) * 60;
  });

  const [isRunning, setIsRunning] = useState(() => {
    const endTime = Number(localStorage.getItem("timerEndTime")) || 0;
    return endTime > Date.now();
  });

  const [savingSession, setSavingSession] = useState(false);
  const [sessionMessage, setSessionMessage] = useState("");
  const sessionCompletedRef = useRef(false);

  // โหลดสัตว์เลี้ยงที่ผู้ใช้เลือก
  useEffect(() => {
    const currentUser = getData("currentUser", null);
    const validPets = ["mochi", "mimi", "bobo", "kitsu"];

    if (currentUser?.selectedPet && validPets.includes(currentUser.selectedPet)) {
      setSelectedPet(currentUser.selectedPet);
    }
  }, []);

  // บันทึกระยะเวลาที่เลือก
  useEffect(() => {
    localStorage.setItem("timerMinutes", String(selectedMinutes));
  }, [selectedMinutes]);

  // บันทึก Study Session และเพิ่ม XP
  const completeSession = useCallback(() => {
    setSavingSession(true);
    setSessionMessage("");

    try {
      const currentUser = getData("currentUser", null);

      if (!currentUser) {
        throw new Error("Please sign in again.");
      }

      const allSessions = getData("study_sessions", []);

      const newSession = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        userId: currentUser.id,
        minutes: selectedMinutes,
        duration: selectedMinutes,
        createdAt: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };

      const sessionSaved = saveData("study_sessions", [
        ...allSessions,
        newSession,
      ]);

      if (!sessionSaved) {
        throw new Error("Could not save study session.");
      }

      // เพิ่ม XP ตามจำนวนนาทีที่เรียน
      const newXP = (Number(currentUser.xp) || 0) + selectedMinutes;

      const updatedUser = {
        ...currentUser,
        xp: newXP,
      };

      const userSaved = saveData("currentUser", updatedUser);

      if (!userSaved) {
        throw new Error("Could not update XP.");
      }

      // อัปเดต XP ในรายการ users ด้วย
      const users = getData("users", []);
      const updatedUsers = users.map((user) =>
        user.id === currentUser.id
          ? { ...user, xp: newXP }
          : user
      );

      saveData("users", updatedUsers);

      // เก็บค่า XP เดิมไว้เผื่อส่วนอื่นในโปรเจกต์ยังเรียกใช้
      localStorage.setItem("studyXP", String(newXP));

      setSessionMessage("Session saved! Great job! ✨");
    } catch (error) {
      console.error("Error saving session:", error);
      setSessionMessage("Couldn't save your session. Please try again.");
    } finally {
      setSavingSession(false);
    }
  }, [selectedMinutes]);

  // ทำงานของ Timer
  useEffect(() => {
    if (!isRunning) return;

    const updateTimer = () => {
      const endTime = Number(localStorage.getItem("timerEndTime")) || 0;
      if (!endTime) return;

      const remaining = Math.ceil((endTime - Date.now()) / 1000);

      if (remaining <= 0) {
        setSeconds(0);
        setIsRunning(false);
        localStorage.removeItem("timerEndTime");

        if (!sessionCompletedRef.current) {
          sessionCompletedRef.current = true;
          completeSession();
        }

        return;
      }

      setSeconds(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [isRunning, completeSession]);

  const startTimer = () => {
    setSessionMessage("");
    sessionCompletedRef.current = false;

    const endTime = Date.now() + seconds * 1000;
    localStorage.setItem("timerEndTime", String(endTime));
    setIsRunning(true);
  };

  const pauseTimer = () => {
    const endTime = Number(localStorage.getItem("timerEndTime")) || 0;
    const remaining = Math.max(
      0,
      Math.ceil((endTime - Date.now()) / 1000)
    );

    setSeconds(remaining);
    localStorage.removeItem("timerEndTime");
    setIsRunning(false);
  };

  const changeDuration = (minutes) => {
    localStorage.removeItem("timerEndTime");
    setIsRunning(false);
    setSelectedMinutes(minutes);
    setSeconds(minutes * 60);
    setSessionMessage("");
    sessionCompletedRef.current = false;
  };

  const resetTimer = () => {
    localStorage.removeItem("timerEndTime");
    setIsRunning(false);
    setSeconds(selectedMinutes * 60);
    setSessionMessage("");
    sessionCompletedRef.current = false;
  };

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const formatTime = (value) => String(value).padStart(2, "0");

  return (
    <div className="timer-page">
      <nav className="timer-nav">
        <button className="timer-logo" onClick={onBack}>
          🐾 StudyPaws
        </button>

        <div className="timer-nav-links">
          <button onClick={onBack}>Dashboard</button>
          <button onClick={onPlanner}>Planner</button>
          <button onClick={onHistory}>History</button>
          <button onClick={onPets}>Pets 🐾</button>
        </div>
      </nav>

      <button className="timer-back" onClick={onBack}>
        ← Dashboard
      </button>

      <div className="timer-card">
        <p className="timer-small">FOCUS MODE ✨</p>

        <div className="timer-animal">
          {petAnimals[selectedPet]}
        </div>

        <h1>Time to lock in.</h1>

        <p className="timer-description">
          {petNames[selectedPet]} is studying with you!
        </p>

        <div className="timer-modes">
          <button
            className={selectedMinutes === 25 ? "timer-mode active" : "timer-mode"}
            onClick={() => changeDuration(25)}
            disabled={isRunning}
          >
            🍅 25 min
          </button>

          <button
            className={selectedMinutes === 50 ? "timer-mode active" : "timer-mode"}
            onClick={() => changeDuration(50)}
            disabled={isRunning}
          >
            ⚡ 50 min
          </button>

          <button
            className={selectedMinutes === 5 ? "timer-mode active" : "timer-mode"}
            onClick={() => changeDuration(5)}
            disabled={isRunning}
          >
            ☕ 5 min
          </button>
        </div>

        <div className="timer-display">
          {formatTime(minutes)}:{formatTime(remainingSeconds)}
        </div>

        <div className="timer-buttons">
          <button
            className="timer-main-btn"
            onClick={isRunning ? pauseTimer : startTimer}
            disabled={savingSession}
          >
            {isRunning ? "Pause" : "Start focusing"}
          </button>

          <button className="timer-reset-btn" onClick={resetTimer}>
            Reset
          </button>
        </div>

        {sessionMessage && <p role="status">{sessionMessage}</p>}

        {savingSession && <p>Saving your session... 🐾</p>}

        <MusicPlayer />

        <p className="timer-tip">
          🍵 Pick your pace and let's get focused!
        </p>
      </div>
    </div>
  );
}

export default Timer;
