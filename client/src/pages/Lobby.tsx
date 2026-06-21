import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { socket } from "../socket";
import "../../design/lobby.css";
import "../../design/styles.css";

type LobbyPlayer = {
  socketId: string;
  userId: string;
  username: string;  
  color: string;
  isHost: boolean;
};

function Lobby() {
  const navigate = useNavigate();

  const [players, setPlayers] = useState<LobbyPlayer[]>([]);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const playerCount = players.length;

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("room:join", {
      userId: user._id,
      username: user.username,
    });

    socket.on("lobby:update", ({ players }) => {
      setPlayers(players);
      setError("");
    });

    socket.on("lobby:error", ({ message }) => {
      setError(message);
    });

    socket.on("game:start", ({ gameId }) => {
      localStorage.setItem(`activeGameId:${user._id}`, gameId); //`activeGameId:${user._id}`, gameId
      localStorage.removeItem("activeGameId");
      navigate(`/newgame/${gameId}`);
    });
    return () => {
      socket.off("lobby:update");
      socket.off("lobby:error");
      socket.off("game:start");
    };
  }, [navigate]);

  function handleStartGame() {
    if (playerCount < 2) return;

    socket.emit("game:start");
  }

  function handleBack() {
    navigate("/home");
  }

  const currentPlayer = players.find((player) => player.userId === user?._id);

  return (
    <div className="page">
      <div className="lobby-container">
        <div className="lobby-header">
          <h1 className="lobby-title">🎲 LUDO</h1>
          <p className="lobby-subtitle">Classic Board Game Experience</p>
        </div>

        <div className="lobby-card">
          <h2>Game Lobby</h2>

          <div className="players-grid">
            {[0, 1, 2, 3].map((index) => {
              const player = players[index];

              return (
                <div
                  key={index}
                  className={`player-slot ${player ? "filled" : "empty"}`}
                >
                  <div className="player-slot-label">
                    Player {index + 1}
                    {player?.isHost ? " Host" : ""}
                  </div>

                  <div className="player-slot-name">
                    {player ? player.username : "Waiting..."}
                  </div>

                  <div
                    className={`player-slot-color ${
                      player ? player.color : "none"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {error && <p className="form-error">{error}</p>}

          <button
            className="start-button"
            onClick={handleStartGame}
            disabled={playerCount < 2 || !currentPlayer?.isHost}
          >
            {currentPlayer?.isHost
              ? `Start Game (${playerCount}/4 Players)`
              : `Waiting for Host (${playerCount}/4 Players)`}
          </button>

          <div className="lobby-footer">
            <button className="back-button" onClick={handleBack}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Lobby;