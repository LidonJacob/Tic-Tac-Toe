import Friendship from "../models/Friendship.js";

const onlineUsers = new Map();

const getFriendIds = async (userId) => {
  const friendships = await Friendship.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  }).select("requester recipient");

  return friendships.map((friendship) =>
    friendship.requester.toString() === userId
      ? friendship.recipient.toString()
      : friendship.requester.toString(),
  );
};

const notifyFriends = async (io, userId, status) => {
  const friendIds = await getFriendIds(userId);

  friendIds.forEach((friendId) => {
    io.to(friendId).emit("friend-presence", {
      userId,
      status,
    });
  });
};

export const handleUserConnection = async (io, socket) => {
  const userId = socket.user._id.toString();

  const wasOffline = !onlineUsers.has(userId);
  const userSockets = onlineUsers.get(userId) || new Set();
  userSockets.add(socket.id);

  onlineUsers.set(userId, userSockets);

  socket.join(userId);

  if (wasOffline) {
    await notifyFriends(io, userId, "online");
  }
};

export const handleUserDisconnection = async (io, socket) => {
  const userId = socket.user._id.toString();
  const userSockets = onlineUsers.get(userId);

  if (!userSockets) return;

  userSockets.delete(socket.id);

  if (userSockets.size === 0) {
    onlineUsers.delete(userId);
    await notifyFriends(io, userId, "offline");
  }
};
