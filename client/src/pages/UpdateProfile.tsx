import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../../design/update-profile.css";
import "../../design/styles.css";

type ProfileFormData = {
  username: string;
  dob: string;
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

function UpdateProfile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user || !user._id) {
    setError("User not logged in");
    return;
  }
  const [formData, setFormData] = useState<ProfileFormData>({
    username: user?.username || "",
    dob: user?.dob?.split("T")[0] || "", 
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [error, setError] = useState<string>("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();

  if (formData.newPassword && formData.newPassword !== formData.confirmNewPassword) {
    setError("Passwords do not match.");
    return;
  }

  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

const token = localStorage.getItem("token");

const response = await fetch(
  "http://localhost:8000/api/auth/update-profile",
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      username: formData.username,
      dob: formData.dob,
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword,
    }),
  }
);

    const data = await response.json();

    if (!response.ok) {
      setError(data.message || "Profile update failed");
      return;
    }

    localStorage.setItem("user", JSON.stringify(data.user));

    setError("");
    navigate("/home");
  } catch (error) {
    setError("Could not connect to server.");
  }
}

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  }

  return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-left">
          <Link to="/home" className="navbar-title">🎲 LUDO</Link>
        </div>

        <div className="navbar-right">
          <div className="coin-display">
            <span className="coin-icon">💰</span>
            <span className="coin-amount">350 Coins</span>
          </div>

          <div className="user-dropdown">
            <button className="dropdown-btn">Username ▼</button>
            <div className="dropdown-menu">
              <Link to="/home" className="dropdown-item">Home</Link>
              <button
                type="button"
                onClick={handleLogout}
                className="dropdown-item logout-btn"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="profile-container">
        <div className="profile-header">
          <h2>Update Profile</h2>
          <p>Edit your account information</p>
        </div>

        <div className="profile-card">
          <form id="update-profile-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                className="form-input"
                placeholder="Your username"
                value={formData.username}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={20}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dob">Date of Birth</label>
              <input
                type="date"
                id="dob"
                name="dob"
                className="form-input"
                value={formData.dob}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-divider">
              <span>Change Password (Optional)</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="current-password">
                Current Password
              </label>
              <input
                type="password"
                id="current-password"
                name="currentPassword"
                className="form-input"
                placeholder="Enter your current password"
                value={formData.currentPassword}
                onChange={handleChange}
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-password">
                New Password
              </label>
              <input
                type="password"
                id="new-password"
                name="newPassword"
                className="form-input"
                placeholder="Enter a new password"
                value={formData.newPassword}
                onChange={handleChange}
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-new-password">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirm-new-password"
                name="confirmNewPassword"
                className="form-input"
                placeholder="Re-enter your new password"
                value={formData.confirmNewPassword}
                onChange={handleChange}
                minLength={6}
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className="form-actions">
              <button type="submit" className="btn-save">
                Save Changes
              </button>
              <Link to="/home" className="btn-cancel">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        <div className="profile-info">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Member Since</span>
              <span className="info-value">January 15, 2024</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total Games</span>
              <span className="info-value">24</span>
            </div>
            <div className="info-item">
              <span className="info-label">Coin Balance</span>
              <span className="info-value">350 Coins</span>
            </div>
            <div className="info-item">
              <span className="info-label">Win Rate</span>
              <span className="info-value">33%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UpdateProfile;