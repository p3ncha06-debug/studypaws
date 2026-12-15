
import { useState } from "react";
import { getData, saveData } from "../utils/storage";
import "./ResetPassword.css";

function ResetPassword({ onLogin }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleReset = () => {
    setError("");
    setMessage("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setError("Please log in again.");
      return;
    }

    const users = getData("users", []);

    const updatedUsers = users.map((user) =>
      user.id === currentUser.id
        ? { ...user, password }
        : user
    );

    const success = saveData("users", updatedUsers);

    if (!success) {
      setError("Unable to update password. Please try again.");
      return;
    }

    setMessage("Password updated successfully! ✨");

    setTimeout(() => {
      onLogin();
    }, 1000);
  };

  return (
    <div className="reset-page">
      <div className="reset-card">
        <div className="reset-animal">🔐</div>

        <p className="reset-small">NEW PASSWORD ✨</p>

        <h1>Set a new password</h1>

        <p className="reset-description">
          Create a new password for your StudyPaws account.
        </p>

        <label>New password</label>

        <div className="reset-password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            className="reset-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        <label>Confirm password</label>

        <div className="reset-password-wrapper">
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="button"
            className="reset-password-toggle"
            onClick={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
          >
            {showConfirmPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {error && <p className="reset-error">{error}</p>}
        {message && <p className="reset-success">{message}</p>}

        <button className="reset-submit" onClick={handleReset}>
          Update password ✨
        </button>
      </div>
    </div>
  );
}

export default ResetPassword;
