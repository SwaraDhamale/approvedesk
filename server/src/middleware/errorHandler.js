export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: errors[0] || 'Validation failed',
      errors,
    });
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({ message: 'Invalid resource ID format.' });
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    const message =
      field === 'email'
        ? 'An account with this email already exists.'
        : `Duplicate value for ${field}.`;
    return res.status(409).json({ message });
  }

  // Explicit HTTP errors
  const statusCode = err.statusCode || 500;
  const message = statusCode < 500 ? err.message : 'Something went wrong on the server.';

  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  return res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
}
