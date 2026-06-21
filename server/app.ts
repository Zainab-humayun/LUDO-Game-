import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.ts";
import statsRoutes from "./routes/statsRoutes.ts";


export const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);

app.get("/", (req, res) => {
  res.send("Backend running");
});