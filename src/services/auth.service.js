// Auth business rules: register, login, and the current account. Knows
// nothing about HTTP.
const { User } = require('../models');
const { hash, compare, dummyHash } = require('../utils/password');
const { sign } = require('../utils/token');
const { AppError } = require('../errors/app-error');

// Minimum password strength: 8+ characters, at least one letter and one digit.
const WEAK_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

async function register({ school_id, full_name, email, password, role }) {
  const taken = await User.findOne({ where: { school_id } });
  if (taken) {
    throw new AppError(409, 'DUPLICATE_SCHOOL_ID', 'An account with this school ID already exists.');
  }

  const emailTaken = await User.findOne({ where: { email } });
  if (emailTaken) {
    throw new AppError(409, 'DUPLICATE_EMAIL', 'An account with this email already exists.');
  }

  if (!WEAK_PASSWORD.test(password || '')) {
    throw new AppError(400, 'WEAK_PASSWORD', 'Password must be at least 8 characters with a letter and a digit.');
  }

  // Role is always PLAYER, even if the body asks for ADMIN.
  const passwordHash = await hash(password);
  const user = await User.create({
    school_id,
    full_name,
    email,
    password_hash: passwordHash,
    role: 'player',
  });

  return user;
}

async function login({ school_id, password }) {
  const user = await User.findForLogin(school_id);
  const hashToCheck = user ? user.password_hash : dummyHash();

  // Always run bcrypt.compare, whether or not the account exists, so a
  // missing account and a wrong password take the same amount of time.
  const ok = await compare(password, hashToCheck);
  if (!ok) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid school ID or password.');
  }

  const token = sign({ sub: user.user_id, schoolId: user.school_id, role: user.role });
  return { token, user };
}

async function me(userId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Account not found.');
  }
  return user;
}

module.exports = { register, login, me };
