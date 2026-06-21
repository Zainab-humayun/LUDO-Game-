import type { Server, Socket } from "socket.io";

import {
  type GameState,
  type Player,
  type TokenColor,
  type TokenPosition,
  aiSelectMove,
  applyMove,
  calculateCoins,
  createGameState,
  getNextTurn,
  getTokenGridPosition,
  getValidMoves,
  rollDice,
} from "../utils/gameLogic.ts";
import { SAFE_SQUARES } from "../utils/boardConfig.ts";

import User from "../models/User.ts";
import Game from "../models/Game.ts";

const gameRooms: Map<string, GameState> = new Map();
const playerTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();

const TURN_TIMEOUT = 20000;

type LobbyPlayerPayload = {
  socketId: string;
  userId: string;
  username: string;
  color: TokenColor;
  isHost: boolean;
};

function getSocketRoomId(socket: Socket): string | undefined {
  return socket.data.roomId;
}

function getSocketUserId(socket: Socket): string | undefined {
  return socket.data.userId;
}

function setSocketData(socket: Socket, roomId: string, userId: string) {
  socket.data.roomId = roomId;
  socket.data.userId = userId;
}

function serializeGameState(gameState: GameState) {
  return {
    gameId: gameState.gameId,

    players: gameState.players.map((player) => {
      return {
        userId: player.userId,
        username: player.username,
        color: player.color,
        isConnected: player.isConnected,
        isAI: player.isAI,
        rank: player.rank,
        captures: player.captures,
        turnsPlayed: player.turnsPlayed,
        sixesRolled: player.sixesRolled,

        tokens: player.tokens.map((token) => {
          const pathPosition =
            token.position.state === "home"
              ? -1
              : token.position.state === "track"
              ? token.position.position
              : token.position.state === "stretch"
              ? 52 + token.position.position
              : 57;

          return {
            ...token,

            status:
              token.position.state === "track" ||
              token.position.state === "stretch"
                ? "active"
                : token.position.state,

            pathPosition,
            pathIndex: pathPosition,
            gridPosition: getTokenGridPosition(token),
          };
        }),
      };
    }),

    currentTurn: gameState.currentTurn,
    turnIndex: gameState.currentTurn,
    currentRoll: gameState.currentRoll,
    status: gameState.status,
    startedAt: gameState.startedAt,
    finishedAt: gameState.finishedAt,
    winner: gameState.winner,
    safeSquares: SAFE_SQUARES,
  };
}

function emitGameState(io: Server, roomId: string, gameState: GameState) {
  const serialized = serializeGameState(gameState);

  io.to(roomId).emit("game:state", {
    game: serialized,
    gameState: serialized,
  });
}

function getLobbyPlayers(
  gameState: GameState,
  roomId: string,
  io: Server
): LobbyPlayerPayload[] {
  return gameState.players.map((player, index) => {
    const socketsInRoom = io.sockets.adapter.rooms.get(roomId);
    let socketId = "";

    if (socketsInRoom) {
      for (const id of socketsInRoom) {
        const roomSocket = io.sockets.sockets.get(id);

        if (roomSocket?.data.userId === player.userId) {
          socketId = id;
          break;
        }
      }
    }

    return {
      socketId,
      userId: player.userId,
      username: player.username,
      color: player.color,
      isHost: index === 0,
    };
  });
}

function clearTurnTimer(roomId: string) {
  const timer = playerTimers.get(roomId);

  if (timer) {
    clearTimeout(timer);
    playerTimers.delete(roomId);
  }
}

function startTurnTimer(io: Server, roomId: string) {
  clearTurnTimer(roomId);

  const timer = setTimeout(() => {
    const gameState = gameRooms.get(roomId);

    if (!gameState || gameState.status !== "playing") {
      return;
    }

    const currentPlayer = gameState.players[gameState.currentTurn];

    if (!currentPlayer) {
      return;
    }

    if (gameState.currentRoll === null) {
      const roll = rollDice();

      currentPlayer.turnsPlayed += 1;

      if (roll === 6) {
        currentPlayer.sixesRolled += 1;
      }

      gameState.currentRoll = roll;

      const validMoves = getValidMoves(currentPlayer, roll);
      const validTokenIds = validMoves.map((move) => move.tokenId);

      io.to(roomId).emit("dice:rolled", {
        diceValue: roll,
        movableTokenIds: validTokenIds,
        username: currentPlayer.username,
        color: currentPlayer.color,
      });

      io.to(roomId).emit("game:rolled", {
        roll,
        playerId: currentPlayer.userId,
        validMoves: validTokenIds,
      });

      emitGameState(io, roomId, gameState);

      if (validMoves.length === 0) {
        setTimeout(() => {
          advanceTurn(io, gameState, roomId, roll === 6);
        }, 800);
      } else {
        setTimeout(() => {
          handleAutoMove(io, gameState, roomId);
        }, 800);
      }

      return;
    }

    handleAutoMove(io, gameState, roomId);
  }, TURN_TIMEOUT);

  playerTimers.set(roomId, timer);
}

function advanceTurn(
  io: Server,
  gameState: GameState,
  roomId: string,
  extraTurn: boolean
) {
  gameState.currentRoll = null;
  gameState.currentTurn = getNextTurn(gameState, extraTurn);

  emitGameState(io, roomId, gameState);

  const currentPlayer = gameState.players[gameState.currentTurn];

  if (currentPlayer?.isAI) {
    setTimeout(() => {
      handleAITurn(io, gameState, roomId);
    }, 900);
  } else {
    startTurnTimer(io, roomId);
  }
}

function handleAutoMove(io: Server, gameState: GameState, roomId: string) {
  const currentPlayer = gameState.players[gameState.currentTurn];

  if (!currentPlayer || gameState.currentRoll === null) {
    return;
  }

  const roll = gameState.currentRoll;
  const validMoves = getValidMoves(currentPlayer, roll);

  if (validMoves.length === 0) {
    advanceTurn(io, gameState, roomId, roll === 6);
    return;
  }

  const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];

  applySelectedMove(
    io,
    gameState,
    roomId,
    currentPlayer,
    randomMove.tokenId,
    randomMove.newPosition
  );
}

function handleAITurn(io: Server, gameState: GameState, roomId: string) {
  const currentPlayer = gameState.players[gameState.currentTurn];

  if (!currentPlayer || gameState.status !== "playing") {
    return;
  }

  const roll = rollDice();

  currentPlayer.turnsPlayed += 1;

  if (roll === 6) {
    currentPlayer.sixesRolled += 1;
  }

  gameState.currentRoll = roll;

  const validMoves = getValidMoves(currentPlayer, roll);
  const validTokenIds = validMoves.map((move) => move.tokenId);

  io.to(roomId).emit("dice:rolled", {
    diceValue: roll,
    movableTokenIds: validTokenIds,
    username: currentPlayer.username,
    color: currentPlayer.color,
  });

  io.to(roomId).emit("game:rolled", {
    roll,
    playerId: currentPlayer.userId,
    validMoves: validTokenIds,
  });

  emitGameState(io, roomId, gameState);

  setTimeout(() => {
    const tokenId = aiSelectMove(currentPlayer, roll);

    if (!tokenId) {
      advanceTurn(io, gameState, roomId, roll === 6);
      return;
    }

    const selectedMove = validMoves.find((move) => {
      return move.tokenId === tokenId;
    });

    if (!selectedMove) {
      advanceTurn(io, gameState, roomId, roll === 6);
      return;
    }

    applySelectedMove(
      io,
      gameState,
      roomId,
      currentPlayer,
      selectedMove.tokenId,
      selectedMove.newPosition
    );
  }, 900);
}

function applySelectedMove(
  io: Server,
  gameState: GameState,
  roomId: string,
  currentPlayer: Player,
  tokenId: string,
  newPosition: TokenPosition
) {
  const roll = gameState.currentRoll;

  if (roll === null) {
    return;
  }

  const { captured, winner } = applyMove(
    gameState,
    currentPlayer.userId,
    tokenId,
    newPosition
  );

  clearTurnTimer(roomId);

  io.to(roomId).emit("token:moved", {
    movedTokenId: tokenId,
    capturedTokenIds: captured ? [captured.id] : [],
  });

  io.to(roomId).emit("game:moved", {
    playerId: currentPlayer.userId,
    tokenId,
    newPosition,
    captured: captured ? captured.id : null,
  });

  if (captured) {
    currentPlayer.captures += 1;

    io.to(roomId).emit("game:capture", {
      capturedBy: currentPlayer.username,
      capturedToken: captured.id,
    });
  }

  if (winner) {
    void handlePlayerFinish(io, gameState, roomId, currentPlayer);
    return;
  }

  advanceTurn(io, gameState, roomId, roll === 6);
}

async function handlePlayerFinish(
  io: Server,
  gameState: GameState,
  roomId: string,
  player: Player
) {
  if (player.rank === undefined) {
    const finishedPlayers = gameState.players.filter((gamePlayer) => {
      return gamePlayer.rank !== undefined;
    });

    player.rank = finishedPlayers.length + 1;
  }

  io.to(roomId).emit("game:player-finish", {
    username: player.username,
    rank: player.rank,
  });

  const rankedPlayers = gameState.players.filter((gamePlayer) => {
    return gamePlayer.rank !== undefined;
  });

  const allPlayersRanked = rankedPlayers.length === gameState.players.length;

  if (!allPlayersRanked) {
    advanceTurn(io, gameState, roomId, false);
    return;
  }

  gameState.status = "finished";
  gameState.finishedAt = new Date();
  gameState.winner = gameState.players.find((p) => p.rank === 1)?.userId;

  for (const gamePlayer of gameState.players) {
    const coins = calculateCoins(gamePlayer.rank!, gameState.players.length);

    await User.findByIdAndUpdate(gamePlayer.userId, {
      $inc: {
        coins,
        total_played: 1,
        total_wins: gamePlayer.rank === 1 ? 1 : 0,
      },
    });
  }

  await Game.create({
    total_players: gameState.players.length,
    players: gameState.players.map((gamePlayer) => {
      return {
        user_id: gamePlayer.userId,
        username: gamePlayer.username,
        color: gamePlayer.color,
        rank: gamePlayer.rank!,
        coins_earned: calculateCoins(gamePlayer.rank!, gameState.players.length),
      };
    }),
    status: "finished",
    started_at: gameState.startedAt,
    finished_at: gameState.finishedAt,
  });

  const rankings = [...gameState.players]
    .sort((a, b) => a.rank! - b.rank!)
    .map((gamePlayer) => {
      return {
        username: gamePlayer.username,
        rank: gamePlayer.rank,
        coins: calculateCoins(gamePlayer.rank!, gameState.players.length),
      };
    });

  emitGameState(io, roomId, gameState);

  io.to(roomId).emit("game:over", {
    game: serializeGameState(gameState),
    rankings,
  });

  clearTurnTimer(roomId);
  gameRooms.delete(roomId);
}

function getWaitingRoom() {
  for (const [roomId, room] of gameRooms.entries()) {
    if (room.status === "waiting" && room.players.length < 4) {
      return {
        roomId,
        room,
      };
    }
  }

  return null;
}

export function setupSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on(
      "room:join",
      ({ userId, username }: { userId: string; username: string }) => {
        try {
          if (!userId || !username) {
            socket.emit("lobby:error", {
              message: "Missing user information.",
            });
            return;
          }

          const existingWaitingRoom = getWaitingRoom();

          let roomId: string;
          let room: GameState;

          if (existingWaitingRoom) {
            roomId = existingWaitingRoom.roomId;
            room = existingWaitingRoom.room;
          } else {
            roomId = `game-${Date.now()}`;
            room = {
              gameId: roomId,
              players: [],
              currentTurn: 0,
              currentRoll: null,
              status: "waiting",
            };

            gameRooms.set(roomId, room);
          }

          const existingPlayer = room.players.find((player) => {
            return player.userId === userId;
          });

          if (existingPlayer) {
            existingPlayer.username = username;
            existingPlayer.isConnected = true;
            existingPlayer.isAI = false;
          } else {
            if (room.players.length >= 4) {
              socket.emit("lobby:error", {
                message: "Room is full.",
              });
              return;
            }

            const color = ["red", "blue", "green", "yellow"][
              room.players.length
            ] as TokenColor;

            room.players.push({
              userId,
              username,
              color,
              tokens: [],
              isConnected: true,
              isAI: false,
              captures: 0,
              turnsPlayed: 0,
              sixesRolled: 0,
            });
          }

          setSocketData(socket, roomId, userId);
          socket.join(roomId);

          io.to(roomId).emit("lobby:update", {
            players: getLobbyPlayers(room, roomId, io),
          });
        } catch (error) {
          console.error("Room join error:", error);

          socket.emit("lobby:error", {
            message: "Failed to join room.",
          });
        }
      }
    );

    socket.on("game:start", () => {
      const roomId = getSocketRoomId(socket);

      if (!roomId) {
        socket.emit("lobby:error", {
          message: "Room not found.",
        });
        return;
      }

      const room = gameRooms.get(roomId);

      if (!room) {
        socket.emit("lobby:error", {
          message: "Game room not found.",
        });
        return;
      }

      if (room.players.length < 2) {
        socket.emit("lobby:error", {
          message: "At least 2 players required to start.",
        });
        return;
      }

      const userId = getSocketUserId(socket);
      const host = room.players[0];

      if (host.userId !== userId) {
        socket.emit("lobby:error", {
          message: "Only the host can start the game.",
        });
        return;
      }

      const gameState = createGameState(
        roomId,
        room.players.map((player) => {
          return {
            userId: player.userId,
            username: player.username,
          };
        })
      );

      gameRooms.set(roomId, gameState);

      io.to(roomId).emit("game:start", {
        gameId: roomId,
      });

      emitGameState(io, roomId, gameState);

      startTurnTimer(io, roomId);
    });

    socket.on(
      "game:join",
      ({
        gameId,
        userId,
        username,
      }: {
        gameId: string;
        userId: string;
        username?: string;
      }) => {
        const gameState = gameRooms.get(gameId);

        if (!gameState) {
          socket.emit("game:error", {
            message: "Game not found.",
          });
          return;
        }

        const player = gameState.players.find((gamePlayer) => {
          return gamePlayer.userId === userId;
        });

        if (!player) {
          socket.emit("game:error", {
            message: "You are not a player in this game.",
          });
          return;
        }

        player.username = username || player.username;
        player.isConnected = true;
        player.isAI = false;

        setSocketData(socket, gameId, userId);
        socket.join(gameId);

        io.to(gameId).emit("game:player-reconnect", {
          username: player.username,
        });

        emitGameState(io, gameId, gameState);
      }
    );

    function handleRollRequest(socketInstance: Socket, payload?: { gameId?: string }) {
      const roomId = payload?.gameId || getSocketRoomId(socketInstance);
      const userId = getSocketUserId(socketInstance);

      if (!roomId || !userId) {
        socketInstance.emit("game:error", {
          message: "Missing room or player identity.",
        });
        return;
      }

      const gameState = gameRooms.get(roomId);

      if (!gameState || gameState.status !== "playing") {
        socketInstance.emit("game:error", {
          message: "Game is not active.",
        });
        return;
      }

      const currentPlayer = gameState.players[gameState.currentTurn];

      if (!currentPlayer || currentPlayer.userId !== userId) {
        socketInstance.emit("game:error", {
          message: "Not your turn.",
        });
        return;
      }

      if (currentPlayer.isAI) {
        socketInstance.emit("game:error", {
          message: "AI is currently controlling this player.",
        });
        return;
      }

      if (gameState.currentRoll !== null) {
        socketInstance.emit("game:error", {
          message: "Already rolled. Move a token first.",
        });
        return;
      }

      const roll = rollDice();

      currentPlayer.turnsPlayed += 1;

      if (roll === 6) {
        currentPlayer.sixesRolled += 1;
      }

      gameState.currentRoll = roll;

      clearTurnTimer(roomId);

      const validMoves = getValidMoves(currentPlayer, roll);
      const validTokenIds = validMoves.map((move) => move.tokenId);

      io.to(roomId).emit("dice:rolled", {
        diceValue: roll,
        movableTokenIds: validTokenIds,
        username: currentPlayer.username,
        color: currentPlayer.color,
      });

      io.to(roomId).emit("game:rolled", {
        roll,
        playerId: userId,
        validMoves: validTokenIds,
      });

      emitGameState(io, roomId, gameState);

      if (validMoves.length === 0) {
        setTimeout(() => {
          advanceTurn(io, gameState, roomId, roll === 6);
        }, 800);
      } else {
        startTurnTimer(io, roomId);
      }
    }

    socket.on("dice:roll", (payload?: { gameId?: string }) => {
      handleRollRequest(socket, payload);
    });

    socket.on("game:roll", () => {
      handleRollRequest(socket);
    });

    socket.on(
  "game:chat",
  ({ gameId, message }: { gameId?: string; message: string }) => {
    const roomId = gameId || socket.data.roomId;
    const userId = socket.data.userId;
    const cleanMessage = message?.trim();

    if (!roomId || !userId || !cleanMessage) {
      return;
    }

    if (cleanMessage.length > 300) {
      socket.emit("game:error", {
        message: "Message is too long. Keep it under 300 characters.",
      });
      return;
    }

    const gameState = gameRooms.get(roomId);

    if (!gameState) {
      socket.emit("game:error", {
        message: "Game room not found.",
      });
      return;
    }

    const player = gameState.players.find((player) => {
      return player.userId === userId;
    });

    if (!player) {
      socket.emit("game:error", {
        message: "You are not a player in this game.",
      });
      return;
    }

    io.to(roomId).emit("game:chat", {
      userId: player.userId,
      username: player.username,
      color: player.color,
      message: cleanMessage,
      timestamp: new Date().toISOString(),
    });
  }
);

    function handleMoveRequest(
      socketInstance: Socket,
      payload: { gameId?: string; tokenId: string }
    ) {
      const roomId = payload.gameId || getSocketRoomId(socketInstance);
      const userId = getSocketUserId(socketInstance);

      if (!roomId || !userId) {
        socketInstance.emit("game:error", {
          message: "Missing room or player identity.",
        });
        return;
      }

      const gameState = gameRooms.get(roomId);

      if (!gameState || gameState.status !== "playing") {
        socketInstance.emit("game:error", {
          message: "Game is not active.",
        });
        return;
      }

      const currentPlayer = gameState.players[gameState.currentTurn];

      if (!currentPlayer || currentPlayer.userId !== userId) {
        socketInstance.emit("game:error", {
          message: "Not your turn.",
        });
        return;
      }

      if (gameState.currentRoll === null) {
        socketInstance.emit("game:error", {
          message: "Must roll first.",
        });
        return;
      }

      const validMoves = getValidMoves(currentPlayer, gameState.currentRoll);

      const selectedMove = validMoves.find((move) => {
        return move.tokenId === payload.tokenId;
      });

      if (!selectedMove) {
        socketInstance.emit("game:error", {
          message: "Invalid move.",
        });
        return;
      }

      applySelectedMove(
        io,
        gameState,
        roomId,
        currentPlayer,
        payload.tokenId,
        selectedMove.newPosition
      );
    }

    socket.on("token:move", (payload: { gameId?: string; tokenId: string }) => {
      handleMoveRequest(socket, payload);
    });

    socket.on("game:move", (payload: { tokenId: string }) => {
      handleMoveRequest(socket, payload);
    });

    socket.on("room:leave", ({ gameId }: { gameId?: string }) => {
      const roomId = gameId || getSocketRoomId(socket);
      const userId = getSocketUserId(socket);

      if (!roomId || !userId) {
        return;
      }

      const gameState = gameRooms.get(roomId);

      if (!gameState) {
        return;
      }

      const player = gameState.players.find((gamePlayer) => {
        return gamePlayer.userId === userId;
      });

      if (!player) {
        return;
      }

      player.isConnected = false;

      if (gameState.status === "playing") {
        player.isAI = true;

        io.to(roomId).emit("game:player-disconnect", {
          username: player.username,
        });

        emitGameState(io, roomId, gameState);

        if (gameState.players[gameState.currentTurn].userId === userId) {
          setTimeout(() => {
            handleAITurn(io, gameState, roomId);
          }, 900);
        }
      } else {
        gameState.players = gameState.players.filter((gamePlayer) => {
          return gamePlayer.userId !== userId;
        });

        io.to(roomId).emit("lobby:update", {
          players: getLobbyPlayers(gameState, roomId, io),
        });

        if (gameState.players.length === 0) {
          gameRooms.delete(roomId);
        }
      }

      socket.leave(roomId);
    });

    socket.on("disconnect", () => {
      const roomId = getSocketRoomId(socket);
      const userId = getSocketUserId(socket);

      if (!roomId || !userId) {
        return;
      }

      const gameState = gameRooms.get(roomId);

      if (!gameState) {
        return;
      }

      const player = gameState.players.find((gamePlayer) => {
        return gamePlayer.userId === userId;
      });

      if (!player) {
        return;
      }

      player.isConnected = false;

      if (gameState.status === "playing") {
        player.isAI = true;

        io.to(roomId).emit("game:player-disconnect", {
          username: player.username,
        });

        emitGameState(io, roomId, gameState);

        if (gameState.players[gameState.currentTurn].userId === userId) {
          setTimeout(() => {
            handleAITurn(io, gameState, roomId);
          }, 900);
        }
      } else {
        gameState.players = gameState.players.filter((gamePlayer) => {
          return gamePlayer.userId !== userId;
        });

        io.to(roomId).emit("lobby:update", {
          players: getLobbyPlayers(gameState, roomId, io),
        });

        if (gameState.players.length === 0) {
          gameRooms.delete(roomId);
        }
      }

      console.log(`Client disconnected: ${socket.id}`);
    });
  });
}
