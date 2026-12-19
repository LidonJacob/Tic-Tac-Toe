const onlineUsers = new Map();

export const handleUserConnection = (socket) => {
  const userId = socket.user._id.toString();

  const userSockets = onlineUsers.get(userId) || new Set();
  userSockets.add(socket.id);

  onlineUsers.set(userId, userSockets);

  socket.join(userId);
};

export const handleUserDisconnection = (socket) => {
  const userId = socket.user._id.toString();
  const userSockets = onlineUsers.get(userId);

  if (!userSockets) return;

  userSockets.delete(socket.id);

  if (userSockets.size === 0) {
    onlineUsers.delete(userId);
  }
};
