/**
 * Consistent JSON Response Helpers
 */

export function successResponse(res, data = null, message = 'Success', statusCode = 200, meta = undefined) {
  const payload = {
    success: true,
    statusCode,
    message,
    data,
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function errorResponse(res, message = 'Internal Server Error', statusCode = 500, errors = undefined) {
  const payload = {
    success: false,
    statusCode,
    message,
  };
  if (errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}
