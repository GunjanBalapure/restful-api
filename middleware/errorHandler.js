/**
 * Handle requests to undefined routes.
 */
const notFound = (req, res, next) => {
  const err = new Error('Route not found');
  err.statusCode = 404;
  next(err);
};

/**
 * Centralized error-handling middleware for Express and Mongoose errors.
 */
const errorHandler = (err, req, res, next) => {
  if (
    err.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && err.status === 400 && 'body' in err)
  ) {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }

  if (err.name === 'CastError') {
    const message =
      err.path === '_id' ? 'Invalid item ID format' : 'Invalid input format';
    return res.status(400).json({ message });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) =>
      e.name === 'CastError' ? `Invalid value for ${e.path}` : e.message
    );
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  const statusCode =
    err.statusCode ||
    err.status ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  if (statusCode >= 500) {
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
  }

  return res.status(statusCode).json({
    message: err.message || 'Request failed',
  });
};

module.exports = { notFound, errorHandler };
