// export type TokenColor = "red" | "blue" | "green" | "yellow";

// export type BoardPosition = {
//   row: number;
//   col: number;
// };

// export type TokenPosition = {
//   state: "home" | "track" | "stretch" | "finished";
//   position: number;
// };

// export type Token = {
//   id: string;
//   color: TokenColor;
//   tokenNumber: number;
//   position: TokenPosition;
// };

// export type Player = {
//   userId: string;
//   username: string;
//   color: TokenColor;
//   tokens: Token[];
//   isConnected: boolean;
//   isAI: boolean;
//   rank?: number;
// };

// export type GameState = {
//   gameId: string;
//   players: Player[];
//   currentTurn: number;
//   currentRoll: number | null;
//   status: "waiting" | "playing" | "finished";
//   winner?: string;
//   startedAt?: Date;
//   finishedAt?: Date;
// };

// const COLORS: TokenColor[] = ["red", "blue", "green", "yellow"];

// const START_POSITIONS: Record<TokenColor, number> = {
//   red: 0,
//   blue: 13,
//   green: 26,
//   yellow: 39,
// };

// const SAFE_SQUARES = [0, 8, 13, 21, 26, 34, 39, 47];

// const HOME_POSITIONS: Record<TokenColor, BoardPosition[]> = {
//   red: [
//     { row: 2, col: 2 },
//     { row: 2, col: 3 },
//     { row: 3, col: 2 },
//     { row: 3, col: 3 },
//   ],

//   blue: [
//     { row: 2, col: 11 },
//     { row: 2, col: 12 },
//     { row: 3, col: 11 },
//     { row: 3, col: 12 },
//   ],

//   green: [
//     { row: 11, col: 2 },
//     { row: 11, col: 3 },
//     { row: 12, col: 2 },
//     { row: 12, col: 3 },
//   ],

//   yellow: [
//     { row: 11, col: 11 },
//     { row: 11, col: 12 },
//     { row: 12, col: 11 },
//     { row: 12, col: 12 },
//   ],
// };

// const MAIN_PATH: BoardPosition[] = [
//   { row: 6, col: 1 },
//   { row: 6, col: 2 },
//   { row: 6, col: 3 },
//   { row: 6, col: 4 },
//   { row: 6, col: 5 },

//   { row: 5, col: 6 },
//   { row: 4, col: 6 },
//   { row: 3, col: 6 },
//   { row: 2, col: 6 },
//   { row: 1, col: 6 },
//   { row: 0, col: 6 },
//   { row: 0, col: 7 },
//   { row: 0, col: 8 },

//   { row: 1, col: 8 },
//   { row: 2, col: 8 },
//   { row: 3, col: 8 },
//   { row: 4, col: 8 },
//   { row: 5, col: 8 },

//   { row: 6, col: 9 },
//   { row: 6, col: 10 },
//   { row: 6, col: 11 },
//   { row: 6, col: 12 },
//   { row: 6, col: 13 },
//   { row: 6, col: 14 },
//   { row: 7, col: 14 },
//   { row: 8, col: 14 },

//   { row: 8, col: 13 },
//   { row: 8, col: 12 },
//   { row: 8, col: 11 },
//   { row: 8, col: 10 },
//   { row: 8, col: 9 },

//   { row: 9, col: 8 },
//   { row: 10, col: 8 },
//   { row: 11, col: 8 },
//   { row: 12, col: 8 },
//   { row: 13, col: 8 },
//   { row: 14, col: 8 },
//   { row: 14, col: 7 },
//   { row: 14, col: 6 },

//   { row: 13, col: 6 },
//   { row: 12, col: 6 },
//   { row: 11, col: 6 },
//   { row: 10, col: 6 },
//   { row: 9, col: 6 },

//   { row: 8, col: 5 },
//   { row: 8, col: 4 },
//   { row: 8, col: 3 },
//   { row: 8, col: 2 },
//   { row: 8, col: 1 },
//   { row: 8, col: 0 },
//   { row: 7, col: 0 },
//   { row: 6, col: 0 },
// ];

// const HOME_STRETCH: Record<TokenColor, BoardPosition[]> = {
//   red: [
//     { row: 7, col: 1 },
//     { row: 7, col: 2 },
//     { row: 7, col: 3 },
//     { row: 7, col: 4 },
//     { row: 7, col: 5 },
//   ],

//   blue: [
//     { row: 1, col: 7 },
//     { row: 2, col: 7 },
//     { row: 3, col: 7 },
//     { row: 4, col: 7 },
//     { row: 5, col: 7 },
//   ],

//   green: [
//     { row: 13, col: 7 },
//     { row: 12, col: 7 },
//     { row: 11, col: 7 },
//     { row: 10, col: 7 },
//     { row: 9, col: 7 },
//   ],

//   yellow: [
//     { row: 7, col: 13 },
//     { row: 7, col: 12 },
//     { row: 7, col: 11 },
//     { row: 7, col: 10 },
//     { row: 7, col: 9 },
//   ],
// };

// const CENTRE_POSITION: BoardPosition = {
//   row: 7,
//   col: 7,
// };

// function getGlobalTrackIndex(color: TokenColor, relativePosition: number) {
//   return (START_POSITIONS[color] + relativePosition) % 52;
// }

// export function getTokenGridPosition(token: Token): BoardPosition {
//   if (token.position.state === "home") {
//     return HOME_POSITIONS[token.color][token.tokenNumber - 1];
//   }

//   if (token.position.state === "track") {
//     const globalIndex = getGlobalTrackIndex(token.color, token.position.position);
//     return MAIN_PATH[globalIndex];
//   }

//   if (token.position.state === "stretch") {
//     return HOME_STRETCH[token.color][token.position.position];
//   }

//   return CENTRE_POSITION;
// }

// export function initializeTokens(color: TokenColor): Token[] {
//   return [1, 2, 3, 4].map((tokenNumber) => {
//     return {
//       id: `${color}-${tokenNumber}`,
//       color,
//       tokenNumber,
//       position: {
//         state: "home",
//         position: 0,
//       },
//     };
//   });
// }

// export function createGameState(
//   gameId: string,
//   playersInput: { userId: string; username: string }[]
// ): GameState {
//   if (playersInput.length < 2 || playersInput.length > 4) {
//     throw new Error("Game must have between 2 and 4 players.");
//   }

//   return {
//     gameId,
//     players: playersInput.map((playerInput, index) => {
//       const color = COLORS[index];

//       return {
//         userId: playerInput.userId,
//         username: playerInput.username,
//         color,
//         tokens: initializeTokens(color),
//         isConnected: true,
//         isAI: false,
//       };
//     }),
//     currentTurn: 0,
//     currentRoll: null,
//     status: "playing",
//     startedAt: new Date(),
//   };
// }

// export function rollDice(): number {
//   return Math.floor(Math.random() * 6) + 1;
// }

// export function getValidMoves(
//   player: Player,
//   roll: number
// ): { tokenId: string; newPosition: TokenPosition }[] {
//   const validMoves: { tokenId: string; newPosition: TokenPosition }[] = [];

//   for (const token of player.tokens) {
//     if (token.position.state === "home") {
//       if (roll === 6) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "track",
//             position: 0,
//           },
//         });
//       }

//       continue;
//     }

//     if (token.position.state === "track") {
//       const newStep = token.position.position + roll;

//       if (newStep <= 51) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "track",
//             position: newStep,
//           },
//         });
//       } else if (newStep >= 52 && newStep <= 56) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "stretch",
//             position: newStep - 52,
//           },
//         });
//       } else if (newStep === 57) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "finished",
//             position: 0,
//           },
//         });
//       }

//       continue;
//     }

//     if (token.position.state === "stretch") {
//       const newStretchPosition = token.position.position + roll;

//       if (newStretchPosition < 5) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "stretch",
//             position: newStretchPosition,
//           },
//         });
//       } else if (newStretchPosition === 5) {
//         validMoves.push({
//           tokenId: token.id,
//           newPosition: {
//             state: "finished",
//             position: 0,
//           },
//         });
//       }
//     }
//   }

//   return validMoves;
// }

// export function isSafeSquareForToken(token: Token, position: TokenPosition) {
//   if (position.state !== "track") {
//     return true;
//   }

//   const globalIndex = getGlobalTrackIndex(token.color, position.position);

//   return SAFE_SQUARES.includes(globalIndex);
// }

// export function checkCapture(
//   gameState: GameState,
//   movedToken: Token,
//   newPosition: TokenPosition
// ): Token | null {
//   if (newPosition.state !== "track") {
//     return null;
//   }

//   if (isSafeSquareForToken(movedToken, newPosition)) {
//     return null;
//   }

//   const movedGlobalIndex = getGlobalTrackIndex(
//     movedToken.color,
//     newPosition.position
//   );

//   for (const player of gameState.players) {
//     if (player.color === movedToken.color) {
//       continue;
//     }

//     for (const token of player.tokens) {
//       if (token.position.state !== "track") {
//         continue;
//       }

//       const opponentGlobalIndex = getGlobalTrackIndex(
//         token.color,
//         token.position.position
//       );

//       if (opponentGlobalIndex === movedGlobalIndex) {
//         return token;
//       }
//     }
//   }

//   return null;
// }

// export function applyMove(
//   gameState: GameState,
//   playerId: string,
//   tokenId: string,
//   newPosition: TokenPosition
// ): { captured: Token | null; winner: boolean } {
//   const player = gameState.players.find((gamePlayer) => {
//     return gamePlayer.userId === playerId;
//   });

//   if (!player) {
//     throw new Error("Player not found.");
//   }

//   const token = player.tokens.find((playerToken) => {
//     return playerToken.id === tokenId;
//   });

//   if (!token) {
//     throw new Error("Token not found.");
//   }

//   token.position = newPosition;

//   const captured = checkCapture(gameState, token, newPosition);

//   if (captured) {
//     captured.position = {
//       state: "home",
//       position: 0,
//     };
//   }

//   const winner = player.tokens.every((playerToken) => {
//     return playerToken.position.state === "finished";
//   });

//   return {
//     captured,
//     winner,
//   };
// }

// export function getNextTurn(gameState: GameState, extraTurn: boolean): number {
//   const currentPlayer = gameState.players[gameState.currentTurn];

//   if (extraTurn && currentPlayer.rank === undefined) {
//     return gameState.currentTurn;
//   }

//   let nextTurn = (gameState.currentTurn + 1) % gameState.players.length;
//   let attempts = 0;

//   while (
//     gameState.players[nextTurn].rank !== undefined &&
//     attempts < gameState.players.length
//   ) {
//     nextTurn = (nextTurn + 1) % gameState.players.length;
//     attempts++;
//   }

//   return nextTurn;
// }

// export function aiSelectMove(player: Player, roll: number): string | null {
//   const validMoves = getValidMoves(player, roll);

//   if (validMoves.length === 0) {
//     return null;
//   }

//   const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];

//   return randomMove.tokenId;
// }

// export function calculateCoins(rank: number, totalPlayers: number): number {
//   if (totalPlayers === 4) {
//     return [100, 50, 25, 0][rank - 1] ?? 0;
//   }

//   if (totalPlayers === 3) {
//     return [50, 25, 0][rank - 1] ?? 0;
//   }

//   if (totalPlayers === 2) {
//     return [25, 0][rank - 1] ?? 0;
//   }

//   return 0;
// }
export type TokenColor = "red" | "blue" | "green" | "yellow";

export type BoardPosition = {
  row: number;
  col: number;
};

export type TokenPosition = {
  state: "home" | "track" | "stretch" | "finished";
  position: number;
};

export type Token = {
  id: string;
  color: TokenColor;
  tokenNumber: number;
  position: TokenPosition;
};

export type Player = {
  userId: string;
  username: string;
  color: TokenColor;
  tokens: Token[];
  isConnected: boolean;
  isAI: boolean;
  rank?: number;
  captures: number;
  turnsPlayed: number;
  sixesRolled: number;
};

export type GameState = {
  gameId: string;
  players: Player[];
  currentTurn: number;
  currentRoll: number | null;
  status: "waiting" | "playing" | "finished";
  winner?: string;
  startedAt?: Date;
  finishedAt?: Date;
};

const COLORS: TokenColor[] = ["red", "blue", "green", "yellow"];

const START_POSITIONS: Record<TokenColor, number> = {
  red: 0,
  blue: 13,
  green: 26,
  yellow: 39,
};

const SAFE_SQUARES = [0, 8, 13, 21, 26, 34, 39, 47];

const HOME_POSITIONS: Record<TokenColor, BoardPosition[]> = {
  red: [
    { row: 2, col: 2 },
    { row: 2, col: 3 },
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  ],

  blue: [
    { row: 2, col: 11 },
    { row: 2, col: 12 },
    { row: 3, col: 11 },
    { row: 3, col: 12 },
  ],

  green: [
    { row: 11, col: 2 },
    { row: 11, col: 3 },
    { row: 12, col: 2 },
    { row: 12, col: 3 },
  ],

  yellow: [
    { row: 11, col: 11 },
    { row: 11, col: 12 },
    { row: 12, col: 11 },
    { row: 12, col: 12 },
  ],
};

const MAIN_PATH: BoardPosition[] = [
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },

  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 },
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  { row: 0, col: 7 },
  { row: 0, col: 8 },

  { row: 1, col: 8 },
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },

  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 },
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  { row: 7, col: 14 },
  { row: 8, col: 14 },

  { row: 8, col: 13 },
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },

  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 },
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  { row: 14, col: 7 },
  { row: 14, col: 6 },

  { row: 13, col: 6 },
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },

  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 },
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

const HOME_STRETCH: Record<TokenColor, BoardPosition[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],

  blue: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],

  green: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],

  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
};

const CENTRE_POSITION: BoardPosition = {
  row: 7,
  col: 7,
};

function getGlobalTrackIndex(color: TokenColor, relativePosition: number) {
  return (START_POSITIONS[color] + relativePosition) % 52;
}

export function getTokenGridPosition(token: Token): BoardPosition {
  if (token.position.state === "home") {
    return HOME_POSITIONS[token.color][token.tokenNumber - 1];
  }

  if (token.position.state === "track") {
    const globalIndex = getGlobalTrackIndex(token.color, token.position.position);
    return MAIN_PATH[globalIndex];
  }

  if (token.position.state === "stretch") {
    return HOME_STRETCH[token.color][token.position.position];
  }

  return CENTRE_POSITION;
}

export function initializeTokens(color: TokenColor): Token[] {
  return [1, 2, 3, 4].map((tokenNumber) => {
    return {
      id: `${color}-${tokenNumber}`,
      color,
      tokenNumber,
      position: {
        state: "home",
        position: 0,
      },
    };
  });
}

export function createGameState(
  gameId: string,
  playersInput: { userId: string; username: string }[]
): GameState {
  if (playersInput.length < 2 || playersInput.length > 4) {
    throw new Error("Game must have between 2 and 4 players.");
  }

  return {
    gameId,
    players: playersInput.map((playerInput, index) => {
      const color = COLORS[index];

      return {
        userId: playerInput.userId,
        username: playerInput.username,
        color,
        tokens: initializeTokens(color),
        isConnected: true,
        isAI: false,
        captures: 0,
        turnsPlayed: 0,
        sixesRolled: 0,
      };
    }),
    currentTurn: 0,
    currentRoll: null,
    status: "playing",
    startedAt: new Date(),
  };
}

export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function getValidMoves(
  player: Player,
  roll: number
): { tokenId: string; newPosition: TokenPosition }[] {
  const validMoves: { tokenId: string; newPosition: TokenPosition }[] = [];

  for (const token of player.tokens) {
    if (token.position.state === "home") {
      if (roll === 6) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "track",
            position: 0,
          },
        });
      }

      continue;
    }

    if (token.position.state === "track") {
      const newStep = token.position.position + roll;

      if (newStep <= 51) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "track",
            position: newStep,
          },
        });
      } else if (newStep >= 52 && newStep <= 56) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "stretch",
            position: newStep - 52,
          },
        });
      } else if (newStep === 57) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "finished",
            position: 0,
          },
        });
      }

      continue;
    }

    if (token.position.state === "stretch") {
      const newStretchPosition = token.position.position + roll;

      if (newStretchPosition < 5) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "stretch",
            position: newStretchPosition,
          },
        });
      } else if (newStretchPosition === 5) {
        validMoves.push({
          tokenId: token.id,
          newPosition: {
            state: "finished",
            position: 0,
          },
        });
      }
    }
  }

  return validMoves;
}

export function isSafeSquareForToken(token: Token, position: TokenPosition) {
  if (position.state !== "track") {
    return true;
  }

  const globalIndex = getGlobalTrackIndex(token.color, position.position);

  return SAFE_SQUARES.includes(globalIndex);
}

export function checkCapture(
  gameState: GameState,
  movedToken: Token,
  newPosition: TokenPosition
): Token | null {
  if (newPosition.state !== "track") {
    return null;
  }

  if (isSafeSquareForToken(movedToken, newPosition)) {
    return null;
  }

  const movedGlobalIndex = getGlobalTrackIndex(
    movedToken.color,
    newPosition.position
  );

  for (const player of gameState.players) {
    if (player.color === movedToken.color) {
      continue;
    }

    for (const token of player.tokens) {
      if (token.position.state !== "track") {
        continue;
      }

      const opponentGlobalIndex = getGlobalTrackIndex(
        token.color,
        token.position.position
      );

      if (opponentGlobalIndex === movedGlobalIndex) {
        return token;
      }
    }
  }

  return null;
}

export function applyMove(
  gameState: GameState,
  playerId: string,
  tokenId: string,
  newPosition: TokenPosition
): { captured: Token | null; winner: boolean } {
  const player = gameState.players.find((gamePlayer) => {
    return gamePlayer.userId === playerId;
  });

  if (!player) {
    throw new Error("Player not found.");
  }

  const token = player.tokens.find((playerToken) => {
    return playerToken.id === tokenId;
  });

  if (!token) {
    throw new Error("Token not found.");
  }

  token.position = newPosition;

  const captured = checkCapture(gameState, token, newPosition);

  if (captured) {
    captured.position = {
      state: "home",
      position: 0,
    };
  }

  const winner = player.tokens.every((playerToken) => {
    return playerToken.position.state === "finished";
  });

  return {
    captured,
    winner,
  };
}

export function getNextTurn(gameState: GameState, extraTurn: boolean): number {
  const currentPlayer = gameState.players[gameState.currentTurn];

  if (extraTurn && currentPlayer.rank === undefined) {
    return gameState.currentTurn;
  }

  let nextTurn = (gameState.currentTurn + 1) % gameState.players.length;
  let attempts = 0;

  while (
    gameState.players[nextTurn].rank !== undefined &&
    attempts < gameState.players.length
  ) {
    nextTurn = (nextTurn + 1) % gameState.players.length;
    attempts++;
  }

  return nextTurn;
}

export function aiSelectMove(player: Player, roll: number): string | null {
  const validMoves = getValidMoves(player, roll);

  if (validMoves.length === 0) {
    return null;
  }

  const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];

  return randomMove.tokenId;
}

export function calculateCoins(rank: number, totalPlayers: number): number {
  if (totalPlayers === 4) {
    return [100, 50, 25, 0][rank - 1] ?? 0;
  }

  if (totalPlayers === 3) {
    return [50, 25, 0][rank - 1] ?? 0;
  }

  if (totalPlayers === 2) {
    return [25, 0][rank - 1] ?? 0;
  }

  return 0;
}