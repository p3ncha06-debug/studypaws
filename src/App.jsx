
import { useEffect, useState } from "react";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Timer from "./pages/Timer";
import History from "./pages/History";
import Planner from "./pages/Planner";
import Pets from "./pages/Pets";
import PetCare from "./pages/PetCare";

import { getData, saveData } from "./utils/storage";

function App() {
  const [page, setPage] = useState(() => {
    const currentUser = getData("currentUser", null);

    const savedPage = localStorage.getItem("currentPage");

    const allowedPages = [
      "home",
      "login",
      "register",
      "dashboard",
      "timer",
      "history",
      "planner",
      "pets",
      "pet-care",
    ];

    if (window.location.pathname === "/reset-password") {
      return "home";
    }

    if (currentUser) {
      const privatePages = [
        "dashboard",
        "timer",
        "history",
        "planner",
        "pets",
        "pet-care",
      ];

      return privatePages.includes(savedPage)
        ? savedPage
        : "dashboard";
    }

    return allowedPages.includes(savedPage) &&
      ["home", "login", "register"].includes(savedPage)
      ? savedPage
      : "home";
  });

  const [loading, setLoading] = useState(false);

  const currentUser = getData("currentUser", null);

  useEffect(() => {
    if (!loading && page !== "reset-password") {
      localStorage.setItem("currentPage", page);
    }
  }, [page, loading]);

  const handleLogin = (user) => {
    if (user) {
      saveData("currentUser", user);
    }

    setPage("dashboard");
  };

  const handleLogout = () => {
    removeCurrentUser();
    localStorage.removeItem("currentPage");
    setPage("home");
  };

  function removeCurrentUser() {
    localStorage.removeItem("studypaws_currentUser");
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff9f0",
          fontSize: "18px",
        }}
      >
        🐰 Loading StudyPaws...
      </div>
    );
  }

  if (page === "reset-password") {
    return (
      <ResetPassword
        onLogin={() => setPage("login")}
      />
    );
  }

  if (page === "login") {
    return (
      <Login
        onBack={() => setPage("home")}
        onRegister={() => setPage("register")}
        onLogin={handleLogin}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onBack={() => setPage("home")}
        onLogin={() => setPage("login")}
      />
    );
  }

  if (
    !currentUser &&
    [
      "dashboard",
      "timer",
      "history",
      "planner",
      "pets",
      "pet-care",
    ].includes(page)
  ) {
    return (
      <Login
        onBack={() => setPage("home")}
        onRegister={() => setPage("register")}
        onLogin={handleLogin}
      />
    );
  }

  if (page === "dashboard") {
    return (
      <Dashboard
        onLogout={handleLogout}
        onTimer={() => setPage("timer")}
        onHistory={() => setPage("history")}
        onPlanner={() => setPage("planner")}
        onPets={() => setPage("pets")}
        onPetCare={() => setPage("pet-care")}
      />
    );
  }

  if (page === "timer") {
    return (
      <Timer
        onBack={() => setPage("dashboard")}
        onPlanner={() => setPage("planner")}
        onHistory={() => setPage("history")}
        onPets={() => setPage("pets")}
        onPetCare={() => setPage("pet-care")}
      />
    );
  }

  if (page === "history") {
    return (
      <History
        onBack={() => setPage("dashboard")}
        onPlanner={() => setPage("planner")}
      />
    );
  }

  if (page === "planner") {
    return (
      <Planner
        onBack={() => setPage("dashboard")}
        onHistory={() => setPage("history")}
      />
    );
  }

  if (page === "pets") {
    return (
      <Pets
        onBack={() => setPage("dashboard")}
        onPlanner={() => setPage("planner")}
        onHistory={() => setPage("history")}
        onPetCare={() => setPage("pet-care")}
      />
    );
  }

  if (page === "pet-care") {
    return <PetCare />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => setPage("home")}>
          🐾 StudyPaws
        </div>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>Home</button>

          <button onClick={() => setPage("login")}>Planner</button>

          <button onClick={() => setPage("login")}>History</button>

          <button
            className="login-btn"
            onClick={() => setPage("login")}
          >
            Log in
          </button>
        </div>
      </nav>

      <main className="hero">
        <div className="hero-text">
          <p className="small-title">YOUR STUDY BESTIE 🐾</p>

          <h1>
            Study smarter,
            <br />
            <span>chill harder.</span>
          </h1>

          <p className="description">
            Plan your study sessions, stay focused,
            and grow with your cute study buddy.
          </p>

          <div className="buttons">
            <button
              className="primary-btn"
              onClick={() => setPage("login")}
            >
              Start studying ✨
            </button>

            <button
              className="secondary-btn"
              onClick={() => setPage("login")}
            >
              Meet the pets 🐰
            </button>
          </div>
        </div>

        <div className="animal-card">
          <div className="sparkle">✦</div>

          <div className="animal">🐰</div>

          <h2>Mochi</h2>

          <p>Your study buddy</p>

          <div className="level">
            <span>Level 1</span>
            <span>0 / 100 XP</span>
          </div>

          <div className="progress">
            <div></div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
