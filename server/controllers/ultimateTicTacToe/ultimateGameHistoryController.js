import UltimateGameHistory from "../../models/ultimateTicTacToe/ultimateGameHistory.js";

export const getUltimateGameHistory = async (req, res) => {
  try {
    const history = await UltimateGameHistory.find({ user: req.user._id }).sort(
      { createdAt: -1 },
    );

    return res.status(200).json({ history });
  } catch (error) {
    console.error("Get ultimate game history error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve ultimate game history",
    });
  }
};
