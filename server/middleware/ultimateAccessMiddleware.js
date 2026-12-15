import UltimatePurchase from "../models/ultimateTicTacToe/UltimatePurchase.js";

export const requireUltimateAccess = async (req, res, next) => {
  const purchase = await UltimatePurchase.findOne({
    user: req.user._id,
    status: "success",
  });

  if (!purchase) {
    return res
      .status(403)
      .json({ message: "Ultimate Tic-Tac-Toe requires premium access" });
  }

  next();
};
