import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.ts";
import type { AuthRequest } from "../middleware/authMiddleware.ts";

function generateToken(id: string) {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
}

export async function signup(req: Request, res: Response) {
  try {
    const { username, dob, password } = req.body;

    if (!username || !dob || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const user = await User.create({
      username,
      dob,
      password,
      coins: 100,
      total_played: 0,
    });

    return res.status(201).json({
      user,
      token: generateToken(user._id.toString()),
    });
  } catch (err) {
    return res.status(500).json({ message: "Signup failed" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    return res.status(200).json({
      user,
      token: generateToken(user._id.toString()),
    });
  } catch {
    return res.status(500).json({ message: "Login failed" });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const { username, dob, currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (username) user.username = username;
    if (dob) user.dob = dob;

    if (newPassword) {
      if (!currentPassword || user.password !== currentPassword) {
        return res.status(400).json({ message: "Wrong current password" });
      }
      user.password = newPassword;
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated",
      user,
    });
  } catch {
    return res.status(500).json({ message: "Update failed" });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch {
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
}