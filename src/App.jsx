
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

    if (window.location.pathname === "/reset-password") {
      return "home";
    }

    const privatePages = [
      "dashboard",
      "timer",
      "history",
      "planner",
      "pets",
      "pet-care",
    ];

    if (currentUser) {
      return privatePages.includes(savedPage)
        ? savedPage
        : "dashboard";
    }

    return ["home", "login", "register"].includes(savedPage)
      ? savedPage
      : "home";
  });

  const [loading] = useState(false);
  const currentUser = getData("currentUser", null);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem("currentPage", page);
    }
  }, [page, loading]);

  const goToPage = (nextPage) => {
    localStorage.setItem("currentPage", nextPage);
    setPage(nextPage);
  };

  const handleLogin = (user) => {
    if (user) {
      saveData("currentUser", user);
    }
    goToPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("studypaws_currentUser");
    localStorage.removeItem("currentPage");
    setPage("home");
  };

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#fff9f0",
        fontSize: "18px",
      }}>
        🐰 Loading StudyPaws...
      </div>
    );
  }

  if (page === "reset-password") {
    return <ResetPassword onLogin={() => goToPage("login")} />;
  }

  if (page === "login") {
    return (
      <Login
        onBack={() => goToPage("home")}
        onRegister={() => goToPage("register")}
        onLogin={handleLogin}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onBack={() => goToPage("home")}
        onLogin={() => goToPage("login")}
      />
    );
  }

  if (
    !currentUser &&
    ["dashboard", "timer", "history", "planner", "pets", "pet-care"].includes(page)
  ) {
    return (
      <Login
        onBack={() => goToPage("home")}
        onRegister={() => goToPage("register")}
        onLogin={handleLogin}
      />
    );
  }

  if (page === "dashboard") {
    return (
      <Dashboard
        onLogout={handleLogout}
        onTimer={() => goToPage("timer")}
        onHistory={() => goToPage("history")}
        onPlanner={() => goToPage("planner")}
        onPets={() => goToPage("pets")}
        onPetCare={() => goToPage("pet-care")}
      />
    );
  }

  if (page === "timer") {
    return (
      <Timer
        onBack={() => goToPage("dashboard")}
        onPlanner={() => goToPage("planner")}
        onHistory={() => goToPage("history")}
        onPets={() => goToPage("pets")}
        onPetCare={() => goToPage("pet-care")}
      />
    );
  }

  if (page === "history") {
    return (
      <History
        onBack={() => goToPage("dashboard")}
        onPlanner={() => goToPage("planner")}
      />
    );
  }

  if (page === "planner") {
    return (
      <Planner
        onBack={() => goToPage("dashboard")}
        onHistory={() => goToPage("history")}
      />
    );
  }

  if (page === "pets") {
    return (
      <Pets
        onBack={() => goToPage("dashboard")}
        onPlanner={() => goToPage("planner")}
        onHistory={() => goToPage("history")}
        onPetCare={() => goToPage("pet-care")}
      />
    );
  }

  if (page === "pet-care") {
    return (
      <PetCare
        onBack={() => goToPage("dashboard")}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => goToPage("home")}>
          🐾 StudyPaws
        </div>

        <div className="nav-links">
          <button onClick={() => goToPage("home")}>Home</button>
          <button onClick={() => goToPage("login")}>Planner</button>
          <button onClick={() => goToPage("login")}>History</button>
          <button className="login-btn" onClick={() => goToPage("login")}>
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
            <button className="primary-btn" onClick={() => goToPage("login")}>
              Start studying ✨
            </button>
            <button className="secondary-btn" onClick={() => goToPage("login")}>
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
