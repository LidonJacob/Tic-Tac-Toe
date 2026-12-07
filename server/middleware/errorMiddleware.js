const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    status: err.status || "error",
    message:
      statusCode === 500 && process.env.NODE_ENV === "production"
        ? "internal server error"
        : err.message || "something went wrong",
  });
};

export default errorMiddleware;
