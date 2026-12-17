import Friendship from "../models/Friendship.js";
import User from "../models/User.js";
import AppError from "../error/AppError.js";

export const searchUsers = async (req, res, next) => {
  const {username} = req.query;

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
