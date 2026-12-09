// Reads Authorization: Bearer <token> into req.user so routes can decide
// what to do. Does NOT reject by itself - that is require-user's job. This
// keeps login/me/registration usable without a token while protected routes
// stay guarded.
const { User } = require('../models');
const { verify } = require('../utils/token');

async function currentUser(req, res, next) {
  const auth = req.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(auth);
  req.user = null;

  if (!match) return next();

  try {
    const payload = verify(match[1]);
    const user = await User.findByPk(payload.sub);
    if (user) req.user = user;
  } catch {
    // Invalid/expired token: leave req.user as null (no information leak).
    req.user = null;
  }

  next();
}

module.exports = currentUser;
