import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import registerSockets from "./sockets/index.js";

const app = express();

// Read the frontend URL from the current environment.
// Local development: http://localhost:5173
// Production (Render): https://loomcode-alpha.vercel.app
// .origin removes any trailing slash automatically.
const CLIENT_URL = new URL(process.env.CLIENT_URL || "http://localhost:5173")
  .origin;

console.log("Allowed frontend origin:", CLIENT_URL);

// Allow requests from the configured frontend.
app.use(
  cors({
    origin: CLIENT_URL,
  }),
);

app.use(express.json({ limit: "1mb" }));

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

// Create HTTP server
const server = http.createServer(app);

// Socket.io CORS configuration
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

registerSockets(io);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB before starting the server.
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
