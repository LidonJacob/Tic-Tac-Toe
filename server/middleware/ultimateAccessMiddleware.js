export const requireUltimateAccess = (req, res, next) => {
  if (!req.user?.hasUltimateAccess) {
    return res
      .status(403)
      .json({ message: "Ultimate Tic-Tac-Toe requires premium access" });
  }
  next();
};
