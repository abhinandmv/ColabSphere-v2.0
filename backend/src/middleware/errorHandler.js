'use strict';

/**
 * Global Express error handler. Must have 4 parameters.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: {
        message: err.message,
        code: 'VALIDATION_ERROR',
        details: err.errors || {},
      },
    });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({
      error: {
        message: 'Duplicate entry',
        code: 'CONFLICT',
        details: err.keyValue || {},
      },
    });
  }

  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    error: {
      message: err.message || 'Internal server error',
      code: err.code || 'SERVER_ERROR',
      details: {},
    },
  });
}

module.exports = { errorHandler };
