import { Router } from "express";
import crypto from "crypto";
import Room from "../models/Room.js";
import Snapshot from "../models/Snapshot.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

const DEFAULT_FILES = [
  { name: "main.js", content: "console.log('Hello from LoomCode');\n" },
];

async function uniqueRoomId() {
  for (let i = 0; i < 5; i++) {
    const id = crypto.randomBytes(3).toString("hex");
    if (!(await Room.exists({ roomId: id }))) return id;
  }
  return crypto.randomBytes(5).toString("hex");
}

// Create a room (guests allowed; if logged in, the room is linked to the user)
router.post("/", optionalAuth, async (req, res) => {
  const { name, files, language } = req.body || {};
  const cleanFiles =
    Array.isArray(files) && files.length
      ? files.slice(0, 20).map((f) => ({
          name: String(f.name || "main.js").slice(0, 40),
          content: String(f.content || ""),
        }))
      : DEFAULT_FILES;

  const room = await Room.create({
    roomId: await uniqueRoomId(),
    name: String(name || "Untitled room").slice(0, 60),
    language: String(language || "javascript"),
    files: cleanFiles,
    owner: req.user ? req.user._id : null,
  });
  res.status(201).json({ roomId: room.roomId, name: room.name });
});

// Rooms of the logged-in user (History page). Must stay above '/:roomId'
router.get("/mine", requireAuth, async (req, res) => {
  const rooms = await Room.find({ owner: req.user._id })
    .sort({ updatedAt: -1 })
    .select("roomId name language updatedAt files.name");
  res.json({ rooms });
});

// Replay: saved snapshots of one file (latest 300, oldest first)
router.get("/:roomId/replay", async (req, res) => {
  const fileName = String(req.query.file || "");
  const snaps = await Snapshot.find({ roomId: req.params.roomId, fileName })
    .sort({ createdAt: -1 })
    .limit(300)
    .select("content author createdAt");
  res.json({ snapshots: snaps.reverse() });
});

// Check that a room exists
router.get("/:roomId", async (req, res) => {
  const room = await Room.findOne({ roomId: req.params.roomId }).select(
    "roomId name language",
  );
  if (!room) return res.status(404).json({ message: "Room not found" });
  res.json({ room });
});

export default router;
