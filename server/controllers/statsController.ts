import type { Response } from "express";

import User from "../models/User.ts";
import Game from "../models/Game.ts";
import type { AuthRequest } from "../middleware/authMiddleware.ts";

export async function getLeaderboard(req: AuthRequest, res: Response) {
  try {
    const users = await User.find()
      .select("username coins total_played")
      .sort({
        coins: -1,
        total_played: 1,
      })
      .limit(100);

    const leaderboard = users.map((user, index) => {
      return {
        rank: index + 1,
        id: user._id,
        username: user.username,
        coins: user.coins,
        total_played: user.total_played,
      };
    });

    return res.status(200).json({
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard error:", error);

    return res.status(500).json({
      message: "Failed to fetch leaderboard",
    });
  }
}

export async function getUserHistory(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const games = await Game.find({
      "players.user_id": userId,
      status: "finished",
    })
      .sort({
        finished_at: -1,
      })
      .limit(50);

    const history = games.map((game) => {
      const userPlayer = game.players.find(
        (player) => player.user_id.toString() === userId
      );

      return {
        gameId: game._id,
        total_players: game.total_players,
        players: game.players.map((player) => ({
          username: player.username,
          color: player.color,
          rank: player.rank,
          coins_earned: player.coins_earned,
        })),
        your_rank: userPlayer?.rank || 0,
        coins_earned: userPlayer?.coins_earned || 0,
        finished_at: game.finished_at,
      };
    });

    return res.status(200).json({
      history,
    });
  } catch (error) {
    console.error("History error:", error);

    return res.status(500).json({
      message: "Failed to fetch history",
    });
  }
}