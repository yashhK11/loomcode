export function registerChatHandlers(io, socket) {
  socket.on("chat-message", ({ roomId, text }) => {
    const user = socket.data.user;
    if (!user || socket.data.roomId !== roomId) return;
    const clean = String(text || "")
      .trim()
      .slice(0, 500);
    if (!clean) return;

    io.to(roomId).emit("chat-message", {
      id: `${Date.now()}-${socket.id.slice(0, 4)}`,
      user: { name: user.name, color: user.color },
      text: clean,
      time: new Date().toISOString(),
    });
  });
}
