
import { useState } from "react";
import { getData, saveData, createId } from "../utils/storage";
import "./Register.css";

function Register({ onBack, onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = () => {
    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const users = getData("users", []);

    const existingUser = users.find(
      (user) => user.email === cleanEmail
    );

    if (existingUser) {
      setError("This email is already registered. Please log in.");
      return;
    }

    const newUser = {
      id: createId(),
      name: cleanName,
      email: cleanEmail,
      password,
      xp: 0,
      selectedPet: "mochi",
      createdAt: new Date().toISOString(),
    };

    const success = saveData("users", [...users, newUser]);

    if (!success) {
      setError("Unable to save your account. Please try again.");
      return;
    }

    setName("");
    setEmail("");
    setPassword("");

    onLogin();
  };

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="register-animal">
          🐰
        </div>

        <p className="register-small">
          JOIN STUDYPAWS ✨
        </p>

        <h1>Create your study space</h1>

        <p className="register-description">
          Make an account and start your study journey.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRegister();
          }}
        >
          <label>Name</label>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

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
              placeholder="Create a password"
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

          {error && (
            <p className="register-error">
              {error}
            </p>
          )}

          <button
            className="register-submit"
            type="submit"
          >
            Create account ✨
          </button>
        </form>

        <p className="login-text">
          Already have an account?

          <button
            className="login-link"
            type="button"
            onClick={onLogin}
          >
            Log in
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

export default Register;
