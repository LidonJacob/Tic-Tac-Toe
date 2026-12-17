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
      $regex: username.trim(),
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

  res.status(201).json({
    message: "Friend request sent successfully",
    friendship,
  });
};
