import { registerRoomHandlers } from "./roomHandlers.js";
import { registerChatHandlers } from "./chatHandlers.js";
import { registerRunHandlers } from "./runHandlers.js";

export default function registerSockets(io) {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);
    registerRoomHandlers(io, socket);
    registerChatHandlers(io, socket);
    registerRunHandlers(io, socket);
  });
}
