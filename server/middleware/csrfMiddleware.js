const allowedOrigins = new Set(
  [process.env.CLIENT_URL]
    .filter(Boolean)
    .map((url) => new URL(url).origin),
);

if (process.env.NODE_ENV !== "production") {
  allowedOrigins.add("http://localhost:5173");
}

export const csrfProtection = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  if (req.path === "/api/payments/webhook") {
    return next();
  }

  const origin = req.get("Origin");

  if (!origin || !allowedOrigins.has(origin)) {
    return res.status(403).json({
      message: "Request origin not allowed",
    });
  }

  next();
};