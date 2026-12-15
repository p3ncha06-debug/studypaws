
import { useState } from "react";
import { getData, saveData } from "../utils/storage";
import "./Login.css";

function Login({ onBack, onRegister, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = () => {
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    const users = getData("users", []);

    const user = users.find(
      (item) =>
        item.email === cleanEmail &&
        item.password === password
    );

    if (!user) {
      setError("Incorrect email or password. Please try again.");
      return;
    }

    const { password: savedPassword, ...safeUser } = user;

    if (remember) {
      saveData("currentUser", safeUser);
    } else {
      // หมายเหตุ: App ปัจจุบันใช้ LocalStorage
      // จึงยังคงบันทึกผู้ใช้ไว้เพื่อให้หน้าเว็บทำงานต่อได้
      saveData("currentUser", safeUser);
    }

    onLogin(safeUser);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-animal">
          🐰
        </div>

        <p className="login-small">
          WELCOME BACK ✨
        </p>

        <h1>Ready to lock in?</h1>

        <p className="login-description">
          Sign in and get back to your study zone.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <label>Email</label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <div className="login-options">
            <label className="remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          {message && (
            <p className="login-success">{message}</p>
          )}

          <button className="login-submit" type="submit">
            Log in ✨
          </button>
        </form>

        <p className="signup-text">
          Don't have an account?

          <button
            className="signup-link"
            type="button"
            onClick={onRegister}
          >
            Sign up
          </button>
        </p>

        <button
          className="back-btn"
          type="button"
          onClick={onBack}
        >
          ← Back to home
        </button>
      </div>
    </div>
  );
}

export default Login;
