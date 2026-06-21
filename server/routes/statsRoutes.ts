import express from "express";

import {
  getLeaderboard,
  getUserHistory,
} from "../controllers/statsController.ts";
import { protect } from "../middleware/authMiddleware.ts";

const router = express.Router();

router.get("/leaderboard", protect, getLeaderboard);
router.get("/history", protect, getUserHistory);
// router.get("/my-history", protect, getUserHistory);

export default router;