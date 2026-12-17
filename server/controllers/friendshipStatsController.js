import mongoose from "mongoose";
import Friendship from "../models/Friendship.js";
import Game from "../models/Game.js";
import UltimateGame from "../models/ultimateTicTacToe/UltimateGame.js";
import AppError from "../error/AppError.js";

export const getFriendHeadToHeadStats = async (req, res, next) => {
  const { friendId } = req.params;

  if (!mongoose.isValidObjectId(friendId)) {
    return next(new AppError("Invalid friend ID", 400));
  }

  const friendship = await Friendship.findOne({
    status: "accepted",
    $or: [
      { requester: req.user._id, recipient: friendId },
      { requester: friendId, recipient: req.user._id },
    ],
  });
  if (!friendship) {
    return next(new AppError("Friendship not found", 404));
  }

  const [classicGames, ultimateGames] = await Promise.all([
    Game.find({
      gameMode: "online",
      status: { $in: ["won", "draw"] },
      "players.user": { $all: [req.user._id, friendId] },
    }).populate("players.user", "username"),

    UltimateGame.find({
      status: "finished",
      "players.user": { $all: [req.user._id, friendId] },
    }).populate("players.user", "username"),
  ]);

  const getResult = (game) => {
    const currentPlayer = game.players.find(
      (player) => player.user?._id.toString() === req.user._id.toString(),
    );

    if (!currentPlayer) return null;

    if (game.isDraw || game.status === "draw") return "draw";

    return game.winner === currentPlayer.symbol ? "win" : "loss";
  };

  const recentMatches = [
    ...classicGames.map(
      (game) => ({
        _id: game._id,
        gameType: "Tic-Tac-Toe",
        opponent: game.players.find(
          (player) => player.user?.id?.toString() !== req.user._id.toString(),
        )?.user?.username,
        result: getResult(game),
        playedAt: game.createdAt,
      }),
      ...ultimateGames.map((game) => ({
        _id: game._id,
        gameType: "Ultimate Tic-Tac-Toe",
        opponent: game.players.find(
          (player) => player.user?._id?.toString() !== req.user._id.toString(),
        )?.user?.username,
        result: getResult(game),
        playedAt: game.createdAt,
      })),
    ),
  ]
    .filter((match) => match.opponent && match.result)
    .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt));

  const stats = {
    totalMatches: recentMatches.length,
    wins: recentMatches.filter((match) => match.result === "win").length,
    losses: recentMatches.filter((match) => match.result === "loss").length,
    draws: recentMatches.filter((match) => match.result === "draw").length,
    games: {
      ticTacToe: recentMatches.filter(
        (match) => match.gameType === "Tic-Tac-Toe",
      ).length,
      ultimateTicTacToe: recentMatches.filter(
        (match) => match.gameType === "Ultimate Tic-Tac-Toe",
      ).length,
    },
  };

  res.status(200).json({
    success: true,
    stats,
    recentMatches: recentMatches.slice(0, 10),
  });
};
