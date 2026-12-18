import Room from "../models/Room.js";
import Snapshot from "../models/Snapshot.js";
import { COLORS, pickColor } from "../utils/cursorColors.js";

// roomId -> { name, language, files, users, hostSocketId, viewOnly, interview, saveTimer, snapTimers }
const activeRooms = new Map();

export function getRoomState(roomId) {
  return activeRooms.get(roomId);
}

const validName = (n) =>
  typeof n === "string" && /^[\w\-. ]{1,40}$/.test(n.trim());
const userList = (state) => [...state.users.values()];
const canEdit = (state, socket) =>
  !state.viewOnly || socket.id === state.hostSocketId;

async function loadRoom(roomId) {
  if (activeRooms.has(roomId)) return activeRooms.get(roomId);
  const doc = await Room.findOne({ roomId });
  if (!doc) return null;
  if (activeRooms.has(roomId)) return activeRooms.get(roomId);
  const state = {
    name: doc.name,
    language: doc.language,
    files: doc.files.map((f) => ({ name: f.name, content: f.content })),
    users: new Map(),
    hostSocketId: null,
    viewOnly: false,
    interview: null,
    saveTimer: null,
    snapTimers: {},
  };
  activeRooms.set(roomId, state);
  return state;
}

async function saveNow(roomId) {
  const state = activeRooms.get(roomId);
  if (!state) return;
  try {
    await Room.updateOne(
      { roomId },
      {
        $set: {
          name: state.name,
          files: state.files,
          language: state.language,
        },
      },
    );
  } catch (err) {
    console.error("Room save failed:", err.message);
  }
}

function scheduleSave(roomId) {
  const state = activeRooms.get(roomId);
  if (!state) return;
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => saveNow(roomId), 1500);
}

// Replay: save a snapshot of a file whenever typing pauses for 1.5 seconds
function scheduleSnapshot(roomId, fileName, author) {
  const state = activeRooms.get(roomId);
  if (!state) return;
  clearTimeout(state.snapTimers[fileName]);
  state.snapTimers[fileName] = setTimeout(async () => {
    const file = state.files.find((f) => f.name === fileName);
    if (!file) return;
    try {
      await Snapshot.create({
        roomId,
        fileName,
        content: file.content,
        author,
      });
    } catch (err) {
      console.error("Snapshot save failed:", err.message);
    }
  }, 1500);
}

// The oldest person still in the room is the host
function ensureHost(state) {
  if (!state.users.has(state.hostSocketId)) {
    state.hostSocketId = state.users.keys().next().value ?? null;
  }
}

async function leaveRoom(io, socket) {
  const roomId = socket.data.roomId;
  if (!roomId) return;
  const state = activeRooms.get(roomId);
  socket.leave(roomId);
  socket.data.roomId = null;
  if (!state) return;

  const user = state.users.get(socket.id);
  state.users.delete(socket.id);
  ensureHost(state);
  if (user) {
    io.to(roomId).emit("user-left", {
      user,
      users: userList(state),
      hostSocketId: state.hostSocketId,
    });
  }

  if (state.users.size === 0) {
    clearTimeout(state.saveTimer);
    await saveNow(roomId);
    if (state.users.size === 0) activeRooms.delete(roomId);
  }
}

export function registerRoomHandlers(io, socket) {
  socket.on("join-room", async ({ roomId, name, userId, color }) => {
    await leaveRoom(io, socket);
    const state = await loadRoom(String(roomId || ""));
    if (!state) {
      socket.emit("room-error", { message: "Room not found" });
      return;
    }

    const used = userList(state).map((u) => u.color);
    const wanted = typeof color === "string" ? color.toLowerCase() : "";
    const chosen =
      COLORS.includes(wanted) && !used.includes(wanted)
        ? wanted
        : pickColor(used);

    const user = {
      socketId: socket.id,
      userId: userId || null,
      name: String(name || "Guest").slice(0, 24),
      color: chosen,
    };

    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.user = user;
    state.users.set(socket.id, user);
    ensureHost(state);

    socket.emit("room-state", {
      roomId,
      name: state.name,
      language: state.language,
      files: state.files,
      users: userList(state),
      you: user,
      hostSocketId: state.hostSocketId,
      viewOnly: state.viewOnly,
      interview: state.interview,
      serverTime: Date.now(),
    });
    socket.to(roomId).emit("user-joined", {
      user,
      users: userList(state),
      hostSocketId: state.hostSocketId,
    });
  });

  socket.on("leave-room", () => leaveRoom(io, socket));
  socket.on("disconnect", () => leaveRoom(io, socket));

  // Live edits: Monaco change deltas plus the full text after the change
  socket.on("code-change", ({ roomId, fileName, changes, content }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId) return;
    if (!canEdit(state, socket)) return;
    if (typeof content !== "string" || content.length > 200000) return;
    const file = state.files.find((f) => f.name === fileName);
    if (!file) return;

    file.content = content;
    socket
      .to(roomId)
      .emit("code-change", { fileName, changes, socketId: socket.id });
    scheduleSave(roomId);
    scheduleSnapshot(roomId, fileName, socket.data.user.name);
  });

  socket.on("cursor-change", ({ roomId, fileName, position }) => {
    const user = socket.data.user;
    if (!user || socket.data.roomId !== roomId) return;
    socket.to(roomId).emit("cursor-change", {
      socketId: socket.id,
      user,
      fileName,
      position,
    });
  });

  // File explorer actions
  socket.on("file-create", ({ roomId, name }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId || !canEdit(state, socket))
      return;
    if (!validName(name)) return;
    const clean = name.trim();
    if (state.files.some((f) => f.name === clean)) return;
    state.files.push({ name: clean, content: "" });
    io.to(roomId).emit("files-update", {
      files: state.files,
      event: { type: "create", name: clean },
    });
    scheduleSave(roomId);
  });

  socket.on("file-rename", ({ roomId, oldName, newName }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId || !canEdit(state, socket))
      return;
    if (!validName(newName)) return;
    const clean = newName.trim();
    const file = state.files.find((f) => f.name === oldName);
    if (!file || state.files.some((f) => f.name === clean)) return;
    file.name = clean;
    io.to(roomId).emit("files-update", {
      files: state.files,
      event: { type: "rename", name: oldName, newName: clean },
    });
    scheduleSave(roomId);
  });

  socket.on("file-delete", ({ roomId, name }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId || !canEdit(state, socket))
      return;
    if (state.files.length <= 1) return;
    state.files = state.files.filter((f) => f.name !== name);
    io.to(roomId).emit("files-update", {
      files: state.files,
      event: { type: "delete", name },
    });
    scheduleSave(roomId);
  });

  // Room settings (host only)
  socket.on("room-settings", ({ roomId, name, viewOnly }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId) return;
    if (socket.id !== state.hostSocketId) return;
    if (typeof name === "string" && name.trim()) {
      state.name = name.trim().slice(0, 60);
    }
    state.viewOnly = Boolean(viewOnly);
    io.to(roomId).emit("room-settings", {
      name: state.name,
      viewOnly: state.viewOnly,
      hostSocketId: state.hostSocketId,
    });
    scheduleSave(roomId);
  });

  // Interview mode (host only)
  socket.on("interview-start", ({ roomId, problem, minutes }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId) return;
    if (socket.id !== state.hostSocketId) return;
    const mins = Math.min(Math.max(parseInt(minutes, 10) || 30, 1), 240);
    state.interview = {
      problem: String(problem || "").slice(0, 3000),
      minutes: mins,
      endsAt: Date.now() + mins * 60000,
    };
    io.to(roomId).emit("interview-update", {
      interview: state.interview,
      serverTime: Date.now(),
    });
  });

  socket.on("interview-stop", ({ roomId }) => {
    const state = activeRooms.get(roomId);
    if (!state || socket.data.roomId !== roomId) return;
    if (socket.id !== state.hostSocketId) return;
    state.interview = null;
    io.to(roomId).emit("interview-update", {
      interview: null,
      serverTime: Date.now(),
    });
  });
}
