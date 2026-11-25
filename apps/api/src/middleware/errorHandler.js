import { errorResponse } from '../lib/response.js';
import { config } from '../config/index.js';

export function errorHandler(err, req, res, next) {
  // Handle Zod Validation Errors
  if (err.name === 'ZodError') {
    const formattedErrors = err.errors?.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    })) || err.issues;
    return errorResponse(res, 'Validation error', 400, formattedErrors);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';

  if (config.NODE_ENV !== 'test' && statusCode === 500) {
    console.error('Unhandled Application Error:', err);
  }

  const errors = err.errors || undefined;

  return errorResponse(res, message, statusCode, errors);
}

export default errorHandler;
