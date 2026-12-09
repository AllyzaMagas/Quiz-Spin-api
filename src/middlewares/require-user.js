// 401 without an account, 403 with the wrong role. Usage:
//   router.use(requireUser);                       // any logged-in account
//   router.use(requireUser('admin'));              // admin-only
const { unauthorized, forbidden } = require('../errors/app-error');

function requireUser(allowedRole) {
  return function requireUser(req, res, next) {
    if (!req.user) {
      return next(unauthorized('Log in first: send the header Authorization: Bearer <token>.'));
    }
    if (allowedRole && req.user.role !== allowedRole) {
      return next(forbidden(`This endpoint requires the ${allowedRole} role.`));
    }
    next();
  };
}

module.exports = requireUser;
