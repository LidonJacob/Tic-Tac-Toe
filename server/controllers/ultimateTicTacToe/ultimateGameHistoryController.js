import UltimateGameHistory from "../../models/ultimateTicTacToe/ultimateGameHistory.js";
import UltimateGame from "../../models/ultimateTicTacToe/UltimateGame.js";

export const getUltimateGameHistory = async (req, res) => {
  try {
    const history = await UltimateGameHistory.find({ user: req.user._id }).sort(
      { createdAt: -1 },
    );

    const onlineGames = await UltimateGame.find({
      "players.user": req.user._id,
      status: "finished",
    })
      .populate("players.user", "username")
      .sort({ createdAt: -1 });

    const combinedHistory = [
      ...history.map((game) => game.toObject()),
      ...onlineGames.map((game) => ({
        ...game.toObject(),
        gameMode: "online",
        gameId: game.roomId,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({ history: combinedHistory });
  } catch (error) {
    console.error("Get ultimate game history error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve ultimate game history",
    });
  }
};

export const saveUltimateGameHistory = async (req, res) => {
  try {
    const {
      gameId,
      gameMode,
      aiDifficulty,
      playerSymbol,
      board,
      miniBoardWinners,
      winner,
      isDraw,
    } = req.body;

    if (
      !gameId ||
      !["local", "ai"].includes(gameMode) ||
      !["X", "O"].includes(playerSymbol) ||
      !Array.isArray(board) ||
      board.length !== 9 ||
      !board.every(
        (miniBoard) =>
          Array.isArray(miniBoard) &&
          miniBoard.length === 9 &&
          miniBoard.every((square) => ["", "X", "O"].includes(square)),
      ) ||
      !Array.isArray(miniBoardWinners) ||
      miniBoardWinners.length !== 9 ||
      !miniBoardWinners.every((value) => [null, "X", "O"].includes(value)) ||
      (winner !== "X" && winner !== "O" && winner !== null) ||
      typeof isDraw !== "boolean" ||
      (!winner && !isDraw)
    ) {
      return res
        .status(400)
        .json({ message: "Invalid or incomplete Ultimate Game result" });
    }

    if (
      gameMode === "ai" &&
      !["easy", "medium", "hard"].includes(aiDifficulty)
    ) {
      return res
        .status(400)
        .json({ message: "Invalid AI difficulty level for this game mode" });
    }

    const history = await UltimateGameHistory.findOneAndUpdate(
      {
        user: req.user._id,
        gameId,
      },
      {
        $set: {
          gameMode,
          aiDifficulty: aiDifficulty ?? null,
          playerSymbol,
          board,
          miniBoardWinners,
          winner,
          isDraw,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.status(200).json({
      message: "Ultimate game history saved successfully",
      history,
    });
  } catch (error) {
    console.error("Save ultimate game history error:", error.message);

    return res.status(500).json({
      message: "Failed to save ultimate game history",
    });
  }
};
