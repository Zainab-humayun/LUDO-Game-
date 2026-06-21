import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { socket } from "../socket";

import "../../design/home.css";
import "../../design/styles.css";

function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!storedUser) {
      navigate("/login");
      return;
    }

    setUser(storedUser);
    fetchUserData();
  }, [navigate]);

  async function fetchUserData() {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch("http://localhost:8000/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();

        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  }

  function handlePlay() {
    /*
      I first check the new user-specific active game key.
      This is safer because two different users may test in the same browser.
    */
    const scopedActiveGameId = localStorage.getItem(
      `activeGameId:${user?._id}`
    );

    /*
      I also check the old key because earlier code saved activeGameId globally.
      If it exists, I migrate it to the user-specific key and then remove the old one.
    */
    const oldActiveGameId = localStorage.getItem("activeGameId");

    if (scopedActiveGameId) {
      navigate(`/newgame/${scopedActiveGameId}`);
      return;
    }

    if (oldActiveGameId && user?._id) {
      localStorage.setItem(`activeGameId:${user._id}`, oldActiveGameId);
      localStorage.removeItem("activeGameId");

      navigate(`/newgame/${oldActiveGameId}`);
      return;
    }

    navigate("/newgame/lobby");
  }

  function handleLogout() {
    socket.disconnect();

    if (user?._id) {
      localStorage.removeItem(`activeGameId:${user._id}`);
    }

    localStorage.removeItem("activeGameId");
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    navigate("/");
  }

  if (!user) {
    return <div>Loading...</div>;
  }

  const totalGames = user.total_played || 0;
  const totalWins = user.total_wins || 0;
  const winRate =
    totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0;

  return (
    <div className="page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-left">
          <Link to="/home" className="navbar-title">
            🎲 LUDO
          </Link>
        </div>

        <div className="navbar-right">
          <div className="coin-display">
            <span className="coin-icon">💰</span>
            <span className="coin-amount">{user.coins || 0} Coins</span>
          </div>

          <div className="user-dropdown">
            <button className="dropdown-btn">{user.username} ▼</button>

            <div className="dropdown-menu">
              <Link to="/update-profile" className="dropdown-item">
                Update Profile
              </Link>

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

      {/* Dashboard */}
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h2>Welcome, {user.username}!</h2>
          <p>Choose an option below to continue</p>
        </div>

        <div className="dashboard-grid">
          {/* Play */}
          <div className="dashboard-card play-card">
            <div className="card-icon">🎮</div>
            <h3>Play Game</h3>
            <p>Join a lobby and play with other players</p>

            <button className="card-button" onClick={handlePlay}>
              Start Playing
            </button>
          </div>

          {/* Leaderboard */}
          <div className="dashboard-card leaderboard-card">
            <div className="card-icon">🏆</div>
            <h3>Leaderboard</h3>
            <p>Check global rankings and player stats</p>

            <button
              className="card-button"
              onClick={() => navigate("/leaderboard")}
            >
              View Rankings
            </button>
          </div>

          {/* History */}
          <div className="dashboard-card history-card">
            <div className="card-icon">📊</div>
            <h3>Game History</h3>
            <p>Review your past matches and results</p>

            <button
              className="card-button"
              onClick={() => navigate("/history")}
            >
              View History
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-section">
          <h3>Your Stats</h3>

          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Total Games</span>
              <span className="stat-value">{totalGames}</span>
            </div>

            <div className="stat-item">
              <span className="stat-label">Wins</span>
              <span className="stat-value">{totalWins}</span>
            </div>

            <div className="stat-item">
              <span className="stat-label">Win Rate</span>
              <span className="stat-value">
                {totalGames > 0 ? `${winRate}%` : "—"}
              </span>
            </div>

            <div className="stat-item">
              <span className="stat-label">Total Coins</span>
              <span className="stat-value">{user.coins || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;