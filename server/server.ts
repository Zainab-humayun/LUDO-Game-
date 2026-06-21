import dns from "dns";
import { config } from "dotenv";
config({ path: "./config.env" });

import http from "http";
import { Server } from "socket.io";

import { app } from "./app.ts";
import { connectDB } from "./utils/db.ts";
import { setupSocketHandlers } from "./sockets/socketHandler.ts";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: false,
  },
});

setupSocketHandlers(io);
// connectDB();

const PORT = process.env.PORT || 8000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});