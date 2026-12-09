// Standard application error. Carries an HTTP status and an error code so the
// central error handler can answer in one shape.
class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function unauthorized(message, code) {
  return new AppError(401, code || 'AUTH_REQUIRED', message || 'Log in first.');
}

function forbidden(message, code) {
  return new AppError(403, code || 'FORBIDDEN', message || 'You are not allowed to do that.');
}

module.exports = { AppError, unauthorized, forbidden };
