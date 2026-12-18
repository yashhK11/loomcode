import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

// One shared connection. The Room page connects and disconnects it.
export const socket = io(SOCKET_URL, { autoConnect: false });
