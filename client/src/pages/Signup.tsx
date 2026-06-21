import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../../design/signup.css";
import "../../design/styles.css";


  type SignupFormData = {
  username: string;
  dob: string;
  password: string;
  confirmPassword: string;
  };

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<SignupFormData>({
    username: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
      const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  try {
    const response = await fetch("http://localhost:8000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: formData.username,
        dob: formData.dob,
        password: formData.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.message || "Signup failed");
      return;
    }

  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("token", data.token);
    setError("");
    navigate("/home");
  } catch (error) {
    setError("Could not connect to server.");
  }
}

  return (
    <div className="page">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-title">🎲 LUDO</h1>
          <p className="auth-subtitle">Create Your Account</p>
        </div>

        <div className="auth-card">
          <h2>Sign Up</h2>

          <form id="signup-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">
                Username
              </label>

              <input
                type="text"
                id="username"
                name="username"
                className="form-input"
                placeholder="Choose a username"
                required
                minLength={2}
                maxLength={20}
                value={formData.username}
                onChange={handleChange}
              />

              <span className="form-hint">
                Must be unique and 2-20 characters
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dob">
                Date of Birth
              </label>

              <input
                type="date"
                id="dob"
                name="dob"
                className="form-input"
                required
                value={formData.dob}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>

              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Enter a strong password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
              />

              <span className="form-hint">Minimum 6 characters</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password">
                Confirm Password
              </label>

              <input
                type="password"
                id="confirm-password"
                name="confirmPassword"
                className="form-input"
                placeholder="Re-enter your password"
                required
                minLength={6}
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="form-button">
              Create Account
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{" "}
              <Link to="/login" className="auth-link">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;