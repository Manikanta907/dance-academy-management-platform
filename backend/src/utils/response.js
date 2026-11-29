export function sendSuccess(res, data, message, statusCode = 200, meta) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError(res, message, statusCode = 400, errors) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
