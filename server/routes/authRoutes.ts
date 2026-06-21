import express from "express";
import { signup, login, updateProfile, getMe} from "../controllers/authController.ts";
import { protect } from "../middleware/authMiddleware.ts";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.put("/update-profile", protect, updateProfile);
router.get("/me", protect, getMe);
export default router;