export function notFoundHandler(req, res, next) {
  res.status(404).json({
    status: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, req, res, next) {
  console.error("[error]", error);

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    status: false,
    message: error.message || "Internal server error",
  });
}
