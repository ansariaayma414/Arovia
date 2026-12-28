import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Handle common MySQL error codes
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with this unique value already exists.';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 400;
    message = 'Referenced record does not exist.';
  } else if (err.code === 'ER_TRUNCATED_WRONG_VALUE' || err.code === 'ER_BAD_FIELD_ERROR') {
    statusCode = 400;
    message = 'Invalid data format or query parameter.';
  }

  if (!env.isProd && statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  const payload = {
    success: false,
    statusCode,
    message,
    ...(errors ? { errors } : {}),
    ...(!env.isProd && statusCode >= 500 ? { stack: err.stack } : {}),
  };

  return res.status(statusCode).json(payload);
}
