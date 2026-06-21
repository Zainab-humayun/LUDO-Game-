import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../../design/history.css";
import "../../design/styles.css";

type HistoryPlayer = {
  username: string;
  color: string;
  rank: number;
  coins_earned: number;
};

type HistoryGame = {
  gameId: string;
  total_players: number;
  players: HistoryPlayer[];
  your_rank: number;
  coins_earned: number;
  finished_at: string;
};

function History() {
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [history, setHistory] = useState<HistoryGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHistory() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch("http://localhost:8000/api/stats/history", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Could not fetch game history.");
          return;
        }

        setHistory(data.history || []);
      } catch (error) {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("activeGameId");
    navigate("/");
  }

  function getOrdinal(rank: number) {
    if (rank === 1) return "1st Place 🥇";
    if (rank === 2) return "2nd Place 🥈";
    if (rank === 3) return "3rd Place 🥉";
    if (rank === 4) return "4th Place";
    return "Not ranked";
  }

  function formatDate(dateString: string) {
    if (!dateString) return "Unknown date";

    return new Date(dateString).toLocaleString();
  }

  function shortGameId(gameId: string) {
    if (!gameId) return "Unknown";

    return gameId.slice(-6);
  }

  function formatPlayers(players: HistoryPlayer[]) {
    const sortedPlayers = [...players].sort((a, b) => a.rank - b.rank);

    const names = sortedPlayers.map((player) => {
      const label =
        player.username === currentUser?.username
          ? "You"
          : player.username;

      return `${label} (${player.color})`;
    });

    while (names.length < 4) {
      names.push("–");
    }

    return names.join(", ");
  }

  return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-left">
          <Link to="/home" className="navbar-title">
            🎲 LUDO
          </Link>
        </div>

        <div className="navbar-right">
          <div className="coin-display">
            <span className="coin-icon">💰</span>
            <span className="coin-amount">
              {currentUser?.coins ?? 0} Coins
            </span>
          </div>

          <div className="user-dropdown">
            <button className="dropdown-btn">
              {currentUser?.username || "User"} ▼
            </button>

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

      <div className="history-container">
        <div className="history-header">
          <div className="header-top">
            <h2>Game History</h2>

            <Link to="/home" className="back-link">
              ← Back to Home
            </Link>
          </div>

          <p className="header-subtitle">Review all your past matches</p>
        </div>

        <div className="history-list">
          {loading && (
            <div className="history-item">
              <div className="game-details">
                <p>Loading game history...</p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="history-item">
              <div className="game-details">
                <p>{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && history.length === 0 && (
            <div className="history-item">
              <div className="game-details">
                <p>No completed games yet.</p>
              </div>
            </div>
          )}

          {!loading &&
            !error &&
            history.map((game) => (
              <div className="history-item" key={game.gameId}>
                <div className="game-header">
                  <span className="game-id">
                    Game #{shortGameId(game.gameId)}
                  </span>

                  <span className="game-date">
                    {formatDate(game.finished_at)}
                  </span>
                </div>

                <div className="game-details">
                  <div className="detail-row">
                    <span className="label">Players:</span>

                    <span className="value">
                      {formatPlayers(game.players)}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="label">Finish Position:</span>

                    <span
                      className={
                        game.your_rank === 1
                          ? "value position-1st"
                          : "value"
                      }
                    >
                      {getOrdinal(game.your_rank)}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="label">Coins Earned:</span>

                    <span className="coins">
                      +{game.coins_earned}
                    </span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default History;