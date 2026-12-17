import Friendship from "../models/Friendship.js";
import User from "../models/User.js";
import AppError from "../error/AppError.js";

export const searchUsers = async (req, res, next) => {
  const { username } = req.query;

  if (!username || !username.trim()) {
    return next(new AppError("Please provide a username to search", 400));
  }

  const users = await User.find({
    username: {
      $regex: RegExp.escape(username.trim()),
      $options: "i",
    },
    _id: { $ne: req.user._id },
  })
    .select("username")
    .limit(10);

  return res.status(200).json({ users });
};

export const sendFriendRequest = async (req, res, next) => {
  const { username } = req.body;

  if (!username || !username.trim()) {
    return next(new AppError("Please provide a username", 400));
  }

  const recipient = await User.findOne({
    username: username.trim().toLowerCase(),
  });

  if (!recipient) {
    return next(new AppError("User not found", 404));
  }

  if (recipient._id.equals(req.user._id)) {
    return next(
      new AppError("You cannot send a friend request to yourself", 400),
    );
  }

  const existingFriendship = await Friendship.findOne({
    pairKey: [req.user._id.toString(), recipient._id.toString()]
      .sort()
      .join(":"),
  });

  if (existingFriendship) {
    return next(
      new AppError("A friendship or friend request already exists", 409),
    );
  }

  const friendship = await Friendship.create({
    requester: req.user._id,
    recipient: recipient._id,
  });

  return res.status(201).json({
    message: "Friend request sent successfully",
    friendship,
  });
};

export const acceptFriendRequest = async (req, res, next) => {
  const { friendshipId } = req.params;

  const friendship = await Friendship.findOne({
    _id: friendshipId,
    recipient: req.user._id,
    status: "pending",
  });

  if (!friendship) {
    return next(
      new AppError("Friend request not found or already processed", 404),
    );
  }

  friendship.status = "accepted";
  await friendship.save();

  return res.status(200).json({
    message: "Friendship request accepted successfully",
    friendship,
  });
};

export const getFriendRequests = async (req, res, next) => {
  const requests = await Friendship.find({
    recipient: req.user._id,
    status: "pending",
  }).populate("requester", "username");

  const validRequests = requests.filter((request) => request.requester);

  return res.status(200).json({ requests: validRequests });
};

export const getFriends = async (req, res, next) => {
  const friendships = await Friendship.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    status: "accepted",
  }).populate("requester recipient", "username avatar");

  const friends = friendships
    .filter((friendship) => friendship.requester && friendship.recipient)
    .map((friendship) => {
      const friend =
        friendship.requester._id.toString() === req.user._id.toString()
          ? friendship.recipient
          : friendship.requester;

      return {
        friendshipId: friendship._id,
        _id: friend._id,
        username: friend.username,
        avatar: friend.avatar,
      };
    });

  return res.status(200).json({ friends });
};

export const declineFriendRequest = async (req, res, next) => {
  const { friendshipId } = req.params;

  const friendship = await Friendship.findOne({
    _id: friendshipId,
    recipient: req.user._id,
    status: "pending",
  });

  if (!friendship) {
    return next(
      new AppError("Friend request not found or already processed", 404),
    );
  }

  await friendship.deleteOne();

  return res.status(200).json({
    message: "Friend Request declined successfully",
  });
};

export const removeFriend = async (req, res, next) => {
  const { friendshipId } = req.params;

  const friendship = await Friendship.findOne({
    _id: friendshipId,
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    status: "accepted",
  });

  if (!friendship) {
    return next(new AppError("Friendship not found", 404));
  }

  await friendship.deleteOne();

  return res.status(200).json({
    message: "Friend removed successfully",
  });
};

export const getSentFriendRequests = async (req, res, next) => {
  const requests = await Friendship.find({
    requester: req.user._id,
    status: "pending",
  }).populate("recipient", "username avatar");

  const validRequests = requests.filter((request) => request.recipient);

  return res.status(200).json({ requests: validRequests });
};

export const cancelFriendRequest = async (req, res, next) => {
  const { friendshipId } = req.params;

  const friendship = await Friendship.findOne({
    _id: friendshipId,
    requester: req.user._id,
    status: "pending",
  });

  if (!friendship) {
    return next(
      new AppError("Friend request not found or already processed", 404),
    );
  }

  await friendship.deleteOne();

  return res.status(200).json({
    message: "Friend request cancelled successfully",
  });
};
