const AppError = require('../utils/AppError');

const errorMiddleware = (err, _req, res, _next) => {
  let error = err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const message = fields.length
      ? `A record with this ${fields.join(', ')} already exists.`
      : 'Duplicate value provided.';
    error = new AppError(message, 409);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    error = new AppError(errors[0]?.message || 'Validation failed', 400, errors);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Session expired. Please log in again.', 401);
  }

  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  const response = {
    success: false,
    message: error.isOperational ? error.message : 'Internal server error',
  };

  if (error.errors) {
    response.errors = error.errors;
  }

  if (!error.isOperational && !isProduction) {
    // Log unexpected errors outside production for debugging
    if (process.env.NODE_ENV !== 'test') {
      // eslint-disable-next-line no-console
      console.error('[Unhandled Error]', err);
    }
    response.message = err.message || 'Internal server error';
  } else if (!error.isOperational && isProduction) {
    // eslint-disable-next-line no-console
    console.error('[Unhandled Error]', err.message);
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
