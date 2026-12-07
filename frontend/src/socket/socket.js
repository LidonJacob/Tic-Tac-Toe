import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.PROD
  ? window.location.origin
  : import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
});
