// Translates between HTTP and the auth service. No SQL, no business rules.
const authService = require('../services/auth.service');

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({
      user_id: user.user_id,
      school_id: user.school_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { token, user } = await authService.login(req.body);
    res.status(200).json({
      token,
      user: {
        user_id: user.user_id,
        school_id: user.school_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await authService.me(req.user.user_id);
    res.status(200).json({
      user_id: user.user_id,
      school_id: user.school_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, getMe };
