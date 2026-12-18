import { getRoomState } from "./roomHandlers.js";
import { runCode } from "../utils/runner.js";

export function registerRunHandlers(io, socket) {
  socket.on("run-code", async ({ roomId, fileName, stdin }) => {
    const state = getRoomState(roomId);
    const user = socket.data.user;
    if (!state || !user || socket.data.roomId !== roomId) return;
    const file = state.files.find((f) => f.name === fileName);
    if (!file) return;

    const who = { name: user.name, color: user.color };
    io.to(roomId).emit("run-started", { user: who, fileName });

    const result = await runCode({
      fileName,
      code: file.content,
      stdin: String(stdin || ""),
    });
    io.to(roomId).emit("run-result", { user: who, fileName, ...result });
  });
}
