import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { socket } from "../socket";
import "../../design/game.css";
import "../../design/styles.css";

type PlayerColor = "red" | "blue" | "green" | "yellow";

type BoardPosition = {
  row: number;
  col: number;
};

type LudoToken = {
  id: string;
  color: PlayerColor;
  tokenNumber: number;
  status: "home" | "active" | "finished";
  pathIndex: number;
  gridPosition: BoardPosition;
};

type LudoPlayer = {
  userId: string;
  username: string;
  color: PlayerColor;
  tokens: LudoToken[];
  isConnected: boolean;
  isAI: boolean;
  rank?: number;
  captures?: number;
  turnsPlayed?: number;
  sixesRolled?: number;
};

type LudoGameState = {
  gameId: string;
  players: LudoPlayer[];
  turnIndex: number;
  currentTurn?: number;
  currentRoll: number | null;
  status: "waiting" | "playing" | "finished";
  safeSquares?: BoardPosition[];
  winner?: string;
};

type ChatMessage = {
  id: string;
  sender: string;
  userId?: string;
  color?: PlayerColor;
  message: string;
  time: string;
  isSystem?: boolean;
};

type FinalRanking = {
  username: string;
  rank: number;
  coins: number;
};

function Game() {
  const navigate = useNavigate();
  const { gameId } = useParams();

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const [gameState, setGameState] = useState<LudoGameState | null>(null);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [movableTokenIds, setMovableTokenIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const [showVictory, setShowVictory] = useState(false);
  const [rollHistory, setRollHistory] = useState<number[]>([]);
  const [rankings, setRankings] = useState<FinalRanking[]>([]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "sys-1",
      sender: "System",
      message: "Game started - good luck everyone!",
      time: new Date().toLocaleTimeString(),
      isSystem: true,
    },
  ]);

 useEffect(() => {
  if (!currentUser) {
    navigate("/login");
    return;
  }

  if (!gameId) {
    setError("Game ID missing.");
    return;
  }

  if (!socket.connected) {
    socket.connect();
  }

  socket.emit("game:join", {
    gameId,
    userId: currentUser._id,
    username: currentUser.username,
  });

  const handleGameState = ({ game, gameState }: any) => {
    const nextGame = game || gameState;

    if (!nextGame) return;

    setGameState(nextGame);

if (nextGame.status === "playing") {
  localStorage.setItem(`activeGameId:${currentUser._id}`, nextGame.gameId);
  localStorage.removeItem("activeGameId");
}

if (nextGame.status === "finished") {
  localStorage.removeItem(`activeGameId:${currentUser._id}`);
  localStorage.removeItem("activeGameId");
}
  };

  const handleDiceRolled = ({
    diceValue,
    movableTokenIds,
    username,
  }: any) => {
    setDiceValue(diceValue);
    setMovableTokenIds(movableTokenIds || []);
    setRollHistory((prev) => [diceValue, ...prev].slice(0, 5));

    const playerName = username || "Player";
    const suffix =
      diceValue === 6
        ? " - extra turn!"
        : !movableTokenIds || movableTokenIds.length === 0
        ? " - no valid moves."
        : "";

    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${playerName} rolled a ${diceValue}${suffix}`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handleTokenMoved = ({ movedTokenId, capturedTokenIds }: any) => {
    setMovableTokenIds([]);

    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message:
          capturedTokenIds && capturedTokenIds.length > 0
            ? `${movedTokenId} moved and captured ${capturedTokenIds.join(", ")}`
            : `${movedTokenId} moved`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handleGameChat = ({
    userId,
    username,
    color,
    message,
    timestamp,
  }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: username,
        userId,
        color,
        message,
        time: timestamp
          ? new Date(timestamp).toLocaleTimeString()
          : new Date().toLocaleTimeString(),
      },
    ]);
  };

  const handleGameMessage = ({ message }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handlePlayerLeft = ({ username }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${username} left the game. AI is now playing for them.`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handlePlayerDisconnect = ({ username }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${username} disconnected. AI will play for them.`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handlePlayerReconnect = ({ username }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${username} rejoined the game.`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handleGameCapture = ({ capturedBy, capturedToken }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${capturedBy} captured ${capturedToken}!`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handlePlayerFinish = ({ username, rank }: any) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: "System",
        message: `${username} finished all tokens at rank ${rank}.`,
        time: new Date().toLocaleTimeString(),
        isSystem: true,
      },
    ]);
  };

  const handleGameOver = ({ game, gameState, rankings: finalRankings }: any) => {
    const finalGame = game || gameState;

    if (finalGame) {
      setGameState(finalGame);
    }

    setRankings(finalRankings || []);
    //addedddddddd
if (currentUser?._id) {
  localStorage.removeItem(`activeGameId:${currentUser._id}`);
}

localStorage.removeItem("activeGameId");
    setShowVictory(true);
  };

  const handleGameError = ({ message }: any) => {
    setError(message);
  };

  socket.off("game:state");
  socket.off("dice:rolled");
  socket.off("token:moved");
  socket.off("game:chat");
  socket.off("game:message");
  socket.off("player:left");
  socket.off("game:player-disconnect");
  socket.off("game:player-reconnect");
  socket.off("game:capture");
  socket.off("game:player-finish");
  socket.off("game:over");
  socket.off("game:error");

  socket.on("game:state", handleGameState);
  socket.on("dice:rolled", handleDiceRolled);
  socket.on("token:moved", handleTokenMoved);
  socket.on("game:chat", handleGameChat);
  socket.on("game:message", handleGameMessage);
  socket.on("player:left", handlePlayerLeft);
  socket.on("game:player-disconnect", handlePlayerDisconnect);
  socket.on("game:player-reconnect", handlePlayerReconnect);
  socket.on("game:capture", handleGameCapture);
  socket.on("game:player-finish", handlePlayerFinish);
  socket.on("game:over", handleGameOver);
  socket.on("game:error", handleGameError);

  return () => {
    socket.off("game:state", handleGameState);
    socket.off("dice:rolled", handleDiceRolled);
    socket.off("token:moved", handleTokenMoved);
    socket.off("game:chat", handleGameChat);
    socket.off("game:message", handleGameMessage);
    socket.off("player:left", handlePlayerLeft);
    socket.off("game:player-disconnect", handlePlayerDisconnect);
    socket.off("game:player-reconnect", handlePlayerReconnect);
    socket.off("game:capture", handleGameCapture);
    socket.off("game:player-finish", handlePlayerFinish);
    socket.off("game:over", handleGameOver);
    socket.off("game:error", handleGameError);
  };
}, [gameId, navigate]);


  const currentTurnIndex = gameState?.turnIndex ?? gameState?.currentTurn ?? 0;

  const currentTurnPlayer = gameState
    ? gameState.players[currentTurnIndex]
    : null;

  const isMyTurn = currentTurnPlayer?.userId === currentUser?._id;

  const winner =
    gameState?.players.find((player) => player.userId === gameState.winner) ||
    gameState?.players.find((player) =>
      player.tokens.every((token) => token.status === "finished")
    );

  function getTokensAtPosition(row: number, col: number) {
    if (!gameState) return [];

    const tokens: LudoToken[] = [];

    for (const player of gameState.players) {
      for (const token of player.tokens) {
        if (token.gridPosition.row === row && token.gridPosition.col === col) {
          tokens.push(token);
        }
      }
    }

    return tokens;
  }

  function boardPositionIsSafe(row: number, col: number) {
    if (!gameState?.safeSquares) return false;

    return gameState.safeSquares.some(
      (square) => square.row === row && square.col === col
    );
  }

  function getTokenClass(token: LudoToken) {
    if (token.color === "yellow") {
      return "token--yel";
    }

    return `token--${token.color}`;
  }

  function renderToken(token: LudoToken) {
    const canMove = movableTokenIds.includes(token.id);

    return (
      <button
        key={token.id}
        type="button"
        className={`token ${getTokenClass(token)} ${
          canMove ? "token--selectable" : ""
        }`}
        onClick={() => handleTokenClick(token.id)}
        disabled={!canMove}
        title={`${token.id} - ${token.status}`}
      >
        {token.color[0].toUpperCase()}
        {token.tokenNumber}
        <span className="token-tip">
          {token.id} - {token.status}
        </span>
      </button>
    );
  }

  function renderSquare(row: number, col: number, extraClass = "") {
    const tokens = getTokensAtPosition(row, col);
    const safeClass = boardPositionIsSafe(row, col) ? "sq--safe" : "";

    return (
      <div className={`sq ${extraClass} ${safeClass}`.trim()}>
        {tokens.map((token) => renderToken(token))}
      </div>
    );
  }

  function renderHomeSlot(row: number, col: number) {
    const tokens = getTokensAtPosition(row, col);

    return (
      <div className="token-slot">
        {tokens.map((token) => renderToken(token))}
      </div>
    );
  }

  function getPlayerStats(player: LudoPlayer) {
    const home = player.tokens.filter((token) => token.status === "home").length;
    const active = player.tokens.filter(
      (token) => token.status === "active"
    ).length;
    const finished = player.tokens.filter(
      (token) => token.status === "finished"
    ).length;

    return {
      home,
      active,
      finished,
      progressPercent: finished * 25,
    };
  }

  function handleRollDice() {
    if (!gameId) return;

    setError("");

    socket.emit("dice:roll", {
      gameId,
    });
  }

  function handleTokenClick(tokenId: string) {
    if (!gameId) return;

    if (!movableTokenIds.includes(tokenId)) return;

    setError("");

    socket.emit("token:move", {
      gameId,
      tokenId,
    });
  }

  function handleSendMessage() {
  const cleanMessage = chatMessage.trim();

  if (!cleanMessage || !gameId) return;

  socket.emit("game:chat", {
    gameId,
    message: cleanMessage,
  });

  setChatMessage("");
}

  function handleLeaveGame() {
        //addedddddddd

      if (gameId && currentUser?._id && gameState?.status === "playing") {
    localStorage.setItem(`activeGameId:${currentUser._id}`, gameId);
  }
  socket.emit("room:leave", {
    gameId,
    userId: currentUser?._id,
  });

  navigate("/home");
}

  function handleSpectate() {
    console.log("Spectate clicked");
  }

  function handlePlayAgain() {
    navigate("/newgame/lobby");
  }

  function handleMainMenu() {
    navigate("/home");
  }

  function handleViewStats() {
    navigate("/history");
  }

  return (
    <div>
      <div className="page">
        {/* TOP BAR */}
        <div className="topbar">
          <div className="topbar-info">
            <div>
              <span>Room: </span>
              <strong>#{gameId || "Loading..."}</strong>
            </div>

            <div>
              <span>Mode: </span>
              <strong>Classic ({gameState?.players.length || 0} players)</strong>
            </div>

            <div>
              <span>Status: </span>
              <strong>{gameState?.status || "Loading..."}</strong>
            </div>
          </div>

          <div className="timer">{isMyTurn ? "Your Turn" : "Waiting"}</div>

          <div className="flex-row gap-8px">
            <button className="btn btn-muted" onClick={handleSpectate}>
              ▶ Spectate
            </button>

            <button className="btn btn-danger" onClick={handleLeaveGame}>
              ✕ Leave Game
            </button>
          </div>
        </div>

        <div className="layout">
          {/* LEFT SIDEBAR */}
          <aside>
            <div className="panel">
              <div className="panel-hd">Dice Panel</div>

              <div className="panel-bd">
                <div className="die-number">
                  {diceValue === null ? "-" : diceValue}
                </div>

                <button
                  className="roll-btn"
                  onClick={handleRollDice}
                  disabled={!isMyTurn || gameState?.currentRoll !== null}
                >
                  Roll!
                </button>

                <div className="roll-hist">
                  <div>
                    Current turn:{" "}
                    <strong>
                      {currentTurnPlayer
                        ? `${currentTurnPlayer.username} (${currentTurnPlayer.color})`
                        : "Loading..."}
                    </strong>
                  </div>

                  <div>
                    Recent rolls:{" "}
                    <strong>
                      {rollHistory.length > 0 ? rollHistory.join(", ") : "None"}
                    </strong>
                  </div>
                </div>

                {gameState?.currentRoll !== null && (
                  <p className="form-hint">
                    Select one of the highlighted tokens.
                  </p>
                )}

                {!isMyTurn && currentTurnPlayer && (
                  <p className="form-hint">
                    Waiting for {currentTurnPlayer.username}.
                  </p>
                )}

                {error && <p className="form-error">{error}</p>}
              </div>
            </div>

            <div className="panel">
              <div className="panel-hd">Players</div>

              <div className="panel-bd">
                {!gameState && <p>Loading players...</p>}

                {gameState?.players.map((player) => {
                  const stats = getPlayerStats(player);
                  const isActive =
                    currentTurnPlayer?.userId === player.userId;

                  return (
                    <div
                      key={player.userId}
                      className={`player-card ${isActive ? "active" : ""}`}
                    >
                      {isActive && (
                        <span className="active-badge">Your Turn</span>
                      )}

                      <div className="p-name">
                        <div className={`p-dot dot-${player.color}`} />
                        {player.username} ({player.color})
                        {player.isAI && " - AI"}
                        {!player.isConnected && " - disconnected"}
                      </div>

                      <div className="p-stats">
                        On board: {stats.active} &nbsp;|&nbsp; Home:{" "}
                        {stats.home} &nbsp;|&nbsp; Fin: {stats.finished}
                      </div>

                      <div className="prog-wrap">
                        <div
                          className={`prog-fill bg-${player.color}`}
                          style={{ width: `${stats.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* BOARD AREA */}
          <div className="board-area">
            <div className="ludo-board">
              {/* ROW 1: Red Home | Top Track | Blue Home */}
              <div className="board-row board-row--top">
                <div className="home home--red">
                  <div className="yard">
                    {renderHomeSlot(2, 2)}
                    {renderHomeSlot(2, 3)}
                    {renderHomeSlot(3, 2)}
                    {renderHomeSlot(3, 3)}
                  </div>
                </div>

                <div className="track-col track-col--top">
                  {renderSquare(0, 6)}
                  {renderSquare(0, 7)}
                  {renderSquare(0, 8)}

                  {renderSquare(1, 6)}
                  {renderSquare(1, 7, "sq--home-blue")}
                  {renderSquare(1, 8, "sq--start-blue")}

                  {renderSquare(2, 6)}
                  {renderSquare(2, 7, "sq--home-blue")}
                  {renderSquare(2, 8)}

                  {renderSquare(3, 6)}
                  {renderSquare(3, 7, "sq--home-blue")}
                  {renderSquare(3, 8)}

                  {renderSquare(4, 6)}
                  {renderSquare(4, 7, "sq--home-blue")}
                  {renderSquare(4, 8)}

                  {renderSquare(5, 6)}
                  {renderSquare(5, 7, "sq--home-blue")}
                  {renderSquare(5, 8)}
                </div>

                <div className="home home--blue">
                  <div className="yard">
                    {renderHomeSlot(2, 11)}
                    {renderHomeSlot(2, 12)}
                    {renderHomeSlot(3, 11)}
                    {renderHomeSlot(3, 12)}
                  </div>
                </div>
              </div>

              {/* ROW 2: Left Track | Centre | Right Track */}
              <div className="board-row board-row--mid">
                <div className="track-col track-col--left">
                  {renderSquare(6, 0)}
                  {renderSquare(6, 1, "sq--start-red")}
                  {renderSquare(6, 2)}
                  {renderSquare(6, 3)}
                  {renderSquare(6, 4)}
                  {renderSquare(6, 5)}

                  {renderSquare(7, 0)}
                  {renderSquare(7, 1, "sq--home-red")}
                  {renderSquare(7, 2, "sq--home-red")}
                  {renderSquare(7, 3, "sq--home-red")}
                  {renderSquare(7, 4, "sq--home-red")}
                  {renderSquare(7, 5, "sq--home-red")}

                  {renderSquare(8, 0)}
                  {renderSquare(8, 1)}
                  {renderSquare(8, 2)}
                  {renderSquare(8, 3)}
                  {renderSquare(8, 4)}
                  {renderSquare(8, 5)}
                </div>

                <div className="centre">
                  <div className="tri tri--top" />
                  <div className="tri tri--right" />
                  <div className="tri tri--bot" />
                  <div className="tri tri--left" />
                  <span className="centre-star">★</span>
                </div>

                <div className="track-col track-col--right">
                  {renderSquare(6, 9)}
                  {renderSquare(6, 10)}
                  {renderSquare(6, 11)}
                  {renderSquare(6, 12)}
                  {renderSquare(6, 13)}
                  {renderSquare(6, 14)}

                  {renderSquare(7, 9, "sq--home-yellow")}
                  {renderSquare(7, 10, "sq--home-yellow")}
                  {renderSquare(7, 11, "sq--home-yellow")}
                  {renderSquare(7, 12, "sq--home-yellow")}
                  {renderSquare(7, 13, "sq--home-yellow")}
                  {renderSquare(7, 14)}

                  {renderSquare(8, 9)}
                  {renderSquare(8, 10)}
                  {renderSquare(8, 11)}
                  {renderSquare(8, 12)}
                  {renderSquare(8, 13, "sq--start-yellow")}
                  {renderSquare(8, 14)}
                </div>
              </div>

              {/* ROW 3: Green Home | Bottom Track | Yellow Home */}
              <div className="board-row board-row--bot">
                <div className="home home--green">
                  <div className="yard">
                    {renderHomeSlot(11, 2)}
                    {renderHomeSlot(11, 3)}
                    {renderHomeSlot(12, 2)}
                    {renderHomeSlot(12, 3)}
                  </div>
                </div>

                <div className="track-col track-col--bot">
                  {renderSquare(9, 6)}
                  {renderSquare(9, 7, "sq--home-green")}
                  {renderSquare(9, 8)}

                  {renderSquare(10, 6)}
                  {renderSquare(10, 7, "sq--home-green")}
                  {renderSquare(10, 8)}

                  {renderSquare(11, 6)}
                  {renderSquare(11, 7, "sq--home-green")}
                  {renderSquare(11, 8)}

                  {renderSquare(12, 6)}
                  {renderSquare(12, 7, "sq--home-green")}
                  {renderSquare(12, 8)}

                  {renderSquare(13, 6, "sq--start-green")}
                  {renderSquare(13, 7, "sq--home-green")}
                  {renderSquare(13, 8)}

                  {renderSquare(14, 6)}
                  {renderSquare(14, 7)}
                  {renderSquare(14, 8)}
                </div>

                <div className="home home--yellow">
                  <div className="yard">
                    {renderHomeSlot(11, 11)}
                    {renderHomeSlot(11, 12)}
                    {renderHomeSlot(12, 11)}
                    {renderHomeSlot(12, 12)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside>
            <div className="panel">
              <div className="panel-hd">Live Chat</div>

              <div className="chat-window">
                <div className="chat-messages">
                  {chatMessages.map((msg) => {
                    const isMine = msg.userId
                      ? msg.userId === currentUser?._id
                      : msg.sender === currentUser?.username;

                    return (
                      <div
                        key={msg.id}
                        className={`chat-msg ${
                          msg.isSystem ? "sys" : isMine ? "mine" : ""
                        }`}
                      >
                        {!msg.isSystem && (
                          <div
                            className={
                              isMine ? "msg-meta flex-end-justify" : "msg-meta"
                            }
                          >
                            <span
                              className={
                                msg.color
                                  ? `msg-sender msg-sender-${msg.color}`
                                  : "msg-sender"
                              }
                            >
                              {msg.sender}
                            </span>
                            <span className="msg-time">{msg.time}</span>
                          </div>
                        )}

                        <div className="msg-bubble">{msg.message}</div>
                      </div>
                    );
                  })}
                </div>

<div className="quick-react">
  {["👏", "😂", "😱", "👍", "😬", "🎉"].map((emoji) => (
    <button
      key={emoji}
      className="qr-btn"
      type="button"
      onClick={() => {
        if (!gameId) return;

        socket.emit("game:chat", {
          gameId,
          message: emoji,
        });
      }}
    >
      {emoji}
    </button>
  ))}
</div>

                <div className="chat-input-row">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                  />

                  <button onClick={handleSendMessage}>Send</button>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-hd">Game Log</div>

              <div className="game-log">
                {chatMessages
                  .filter((msg) => msg.isSystem)
                  .map((msg) => (
                    <div className="log-entry" key={msg.id}>
                      <span className="log-time">{msg.time}</span>
                      <div className="log-dot log-dot-red" />
                      <span className="log-text">{msg.message}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-hd">Scores &amp; Stats</div>

              <div className="panel-bd">
                <div className="score-grid">
                  <div className="score-cell">
                    <div className="sc-label">Current Roll</div>
                    <div className="sc-value">{gameState?.currentRoll ?? "—"}</div>
                  </div>

                  <div className="score-cell">
                    <div className="sc-label">Movable Tokens</div>
                    <div className="sc-value">{movableTokenIds.length}</div>
                  </div>

                  <div className="score-cell">
                    <div className="sc-label">Players</div>
                    <div className="sc-value">{gameState?.players.length ?? 0}</div>
                  </div>

                  <div className="score-cell">
                    <div className="sc-label">Your Turn</div>
                    <div className="sc-value">{isMyTurn ? "Yes" : "No"}</div>
                  </div>
                </div>

                <div className="standings-wrap">
                  <div className="standings-title">Player Stats</div>

                  {gameState?.players.map((player) => (
                    <div className="standing-row" key={`stats-${player.userId}`}>
                      <div className={`p-dot dot-${player.color}`} />
                      <span className="flex-1">{player.username}</span>
                      <strong>
                        C: {player.captures ?? 0} | T: {player.turnsPlayed ?? 0} | 6s:{" "}
                        {player.sixesRolled ?? 0}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="standings-wrap">
                  <div className="standings-title">Standings</div>

                  {gameState?.players.map((player, index) => {
                    const stats = getPlayerStats(player);

                    return (
                      <div className="standing-row" key={player.userId}>
                        <span className="s-rank">{index + 1}.</span>
                        <div className={`p-dot dot-${player.color}`} />
                        <span className="flex-1">
                          {player.username} ({player.color})
                        {player.isAI && " - AI"}
                        {!player.isConnected && " - disconnected"}
                        </span>
                        <strong>{stats.finished} fin</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* VICTORY OVERLAY */}
      {showVictory && (
        <div className="victory-overlay" id="victory-overlay">
          <div className="victory-card">
            <div className="vc-trophy">🏆</div>
            <h2>Victory!</h2>

            <div className={`vc-winner color-${winner?.color || "red"}`}>
              {winner
                ? `${winner.username} (${winner.color}) Wins!`
                : "Game Over!"}
            </div>

            <div className="vc-stats">
              {rankings.length > 0 ? (
                rankings.map((entry) => (
                  <div key={`${entry.rank}-${entry.username}`}>
                    #{entry.rank} {entry.username} — {entry.coins} coins
                  </div>
                ))
              ) : (
                <div>Final standings unavailable.</div>
              )}
            </div>

            <div className="vc-actions">
              <button className="btn btn-success" onClick={handlePlayAgain}>
                Play Again
              </button>

              <button className="btn btn-muted" onClick={handleMainMenu}>
                Main Menu
              </button>

              <button className="btn btn-primary" onClick={handleViewStats}>
                View Stats
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Game;