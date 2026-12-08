// Maps database constraints (UNIQUE, CHECK, foreign key) to an HTTP status,
// an error code and a client-friendly message. Used by the central error
// handler so every failed request answers in one error shape.
//
// Keys are PostgreSQL constraint names. Sequelize does not always populate
// `error.constraint`, so `error.fields` (the columns that violated the rule)
// is used together with `columnMap` to find the matching entry.
const constraints = {
  // users
  users_school_id_key: {
    status: 409,
    code: 'DUPLICATE_SCHOOL_ID',
    message: 'An account with this school ID already exists.',
  },
  users_email_key: {
    status: 409,
    code: 'DUPLICATE_EMAIL',
    message: 'An account with this email already exists.',
  },
  // tournament_players (one seat per account per game)
  unique_tournament_user: {
    status: 409,
    code: 'DUPLICATE_SEAT',
    message: 'This account already has a seat in this game.',
  },
  // tournament_sessions
  tournament_sessions_session_code_key: {
    status: 409,
    code: 'DUPLICATE_SESSION_CODE',
    message: 'A session with this code already exists.',
  },
};

// Table -> column -> constraint entry. Used when Sequelize only reports the
// offending columns (error.fields) and not the constraint name.
const columnMap = {
  users: {
    school_id: constraints.users_school_id_key,
    email: constraints.users_email_key,
  },
  tournament_players: {
    tournament_id: constraints.unique_tournament_user,
    user_id: constraints.unique_tournament_user,
  },
  tournament_sessions: {
    session_code: constraints.tournament_sessions_session_code_key,
  },
};

function forConstraint(name) {
  return constraints[name] || null;
}

function forColumn(table, column) {
  return (columnMap[table] && columnMap[table][column]) || null;
}

// Returns { status, code, message } for a database error, or a sensible
// default when the constraint cannot be identified. `fields` is the object
// of violating columns from a Sequelize UniqueConstraintError.
function mapError(error, table, fields = {}) {
  const detail = String(error.detail || error.message || '');
  const column = Object.keys(fields)[0] || null;
  const matched =
    forConstraint(error.constraint) ||
    (column ? forColumn(table, column) : null);

  if (matched) return matched;

  // Foreign key violation: the referenced row does not exist.
  if (/violates foreign key/.test(detail)) {
    return {
      status: 400,
      code: 'INVALID_REFERENCE',
      message: 'The referenced record does not exist.',
    };
  }

  // Check constraint violation: a value is not allowed.
  if (/violates check constraint/.test(detail)) {
    return {
      status: 400,
      code: 'INVALID_VALUE',
      message: 'One of the values is not allowed.',
    };
  }

  // NOT NULL violation: a required value is missing.
  if (/null/.test(detail) && /not null/.test(detail)) {
    return {
      status: 400,
      code: 'MISSING_VALUE',
      message: 'A required value is missing.',
    };
  }

  return {
    status: 400,
    code: 'BAD_REQUEST',
    message: error.message || 'The request could not be completed.',
  };
}

module.exports = { mapError, forConstraint, forColumn };
