import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../../design/leaderboard.css";
import "../../design/styles.css";

type LeaderboardPlayer = {
  rank: number;
  id: string;
  username: string;
  coins: number;
  total_played: number;
};

function Leaderboard() {
const navigate = useNavigate();
const currentUser = JSON.parse(localStorage.getItem("user") || "null");

useEffect(() => {
  if (!currentUser) {
    navigate("/login");
  }
}, [navigate]);

  const [search, setSearch] = useState("");
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchLeaderboard() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:8000/api/stats/leaderboard", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not fetch leaderboard");
        return;
      }

      setPlayers(data.leaderboard);
    } catch (error) {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
  }

  //AT END. FIX GAME RN
  function handleNextPage() {
  }

  function handlePreviousPage() {
  }

  function handleLogout() {
    // socket.off();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  }

  const filteredPlayers = players.filter((player) =>
    player.username.toLowerCase().includes(search.toLowerCase())
  );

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

      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <div className="header-top">
            <h2>Global Leaderboard</h2>
            <Link to="/home" className="back-link">
              ← Back to Home
            </Link>
          </div>

          <div className="search-section">
            <input
              type="text"
              id="search-input"
              className="search-input"
              placeholder="Search by username..."
              value={search}
              onChange={handleSearch}
            />
          </div>
        </div>

        <div className="leaderboard-wrapper">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th className="rank-col">Rank</th>
                <th className="name-col">Username</th>
                <th className="games-col">Games Played</th>
                <th className="coins-col">Coins</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4}>Loading leaderboard...</td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan={4}>{error}</td>
                </tr>
              )}

              {!loading && !error && filteredPlayers.length === 0 && (
                <tr>
                  <td colSpan={4}>No players found.</td>
                </tr>
              )}

              {!loading &&
                !error &&
                filteredPlayers.map((player) => (
                  <tr key={player.id}>
                    <td className="rank">{player.rank}</td>
                    <td className="username">{player.username}</td>
                    <td className="games">{player.total_played}</td>
                    <td className="coins">{player.coins}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button
            type="button"
            className="page-btn prev"
            onClick={handlePreviousPage}
          >
            ← Previous
          </button>

          <span className="page-info">Page 1</span>

          <button
            type="button"
            className="page-btn next"
            onClick={handleNextPage}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;