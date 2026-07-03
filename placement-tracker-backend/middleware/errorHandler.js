const { sendError } = require('../utils/response');

/**
 * Catches errors thrown/forwarded from anywhere in the app (including
 * Mongoose validation/cast errors and duplicate key errors) and returns
 * a consistent JSON error response instead of leaking stack traces.
 */
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid value for field: ${err.path}`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return sendError(res, 400, messages.join(', '));
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, 409, `Duplicate value for field: ${field}`);
  }

  return sendError(res, err.statusCode || 500, err.message || 'Internal Server Error');
};

/**
 * Handles requests to routes that don't exist.
 */
const notFound = (req, res) => {
  return sendError(res, 404, `Route not found: ${req.originalUrl}`);
};

module.exports = { errorHandler, notFound };
