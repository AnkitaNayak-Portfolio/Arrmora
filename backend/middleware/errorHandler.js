export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function normalizeError(err) {
  if (err?.name === 'CastError') {
    return { statusCode: 400, message: `Invalid ${err.path || 'resource'} ID` };
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return { statusCode: 409, message: `Duplicate value for ${field}` };
  }
  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message).join(', ');
    return { statusCode: 400, message: details || 'Validation failed' };
  }
  if (err?.name === 'MulterError') {
    return { statusCode: 400, message: err.message || 'Invalid file upload' };
  }
  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return { statusCode: 401, message: 'Invalid or expired authentication token' };
  }
  return {
    statusCode: err?.statusCode || 500,
    message: err?.message || 'Internal Server Error',
  };
}

export const errorHandler = (err, req, res, next) => {
  const { statusCode, message } = normalizeError(err);
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error] ${statusCode} - ${message}`);
  }
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
