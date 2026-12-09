// Last stop for any error thrown in a route. Four arguments = error handler.
// The client gets clean JSON; the stack trace stays in the server log.
function errorHandler(err, req, res, next) {
  console.error(err);

  let status = err.status || 500;
  let code = err.code || 'BAD_REQUEST';
  let message = err.message || 'Something went wrong on the server.';

  // Multer errors (wrong file type, oversize file) are client errors, not
  // server faults.
  if (err.code === 'LIMIT_FILE_SIZE' || err.code === 'INVALID_FILE_TYPE') {
    status = 400;
    code = err.code === 'LIMIT_FILE_SIZE' ? 'FILE_TOO_LARGE' : 'INVALID_FILE_TYPE';
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large. Maximum size is 1 MB.'
        : 'Only PNG and JPEG images are allowed.';
  }

  const isServerFault = status >= 500;

  res.status(status).json({
    error: {
      code: isServerFault ? 'INTERNAL_ERROR' : code,
      message: isServerFault ? 'Something went wrong on the server.' : message,
    },
  });
}

module.exports = errorHandler;
