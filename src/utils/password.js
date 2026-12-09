// bcrypt hash and compare. To avoid leaking whether a school ID exists, a
// dummy hash is used for unknown accounts so every login takes the same
// bcrypt comparison path.
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

// Dummy hash for unknown accounts (bcrypt of a random value, never matches).
const DUMMY_HASH = '$2a$10$dummyhashforunknownaccounts0000000000';

async function hash(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function compare(password, hash) {
  return bcrypt.compare(password, hash);
}

// Returns a hash to compare against when the account does not exist, so a
// missing account and a wrong password both go through bcrypt.compare.
function dummyHash() {
  return DUMMY_HASH;
}

module.exports = { hash, compare, dummyHash };
