// Business rules for game sessions. Knows nothing about HTTP.
const sessionRepository = require('../repositories/session.repository');
const { mapError } = require('../errors/constraint-map');

class SessionError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function createSession(data) {
  try {
    return await sessionRepository.create(data);
  } catch (error) {
    const mapped = mapError(error, 'tournament_sessions', error.fields || {});
    throw new SessionError(mapped.status, mapped.code, mapped.message);
  }
}

async function listSessions() {
  return sessionRepository.findAll();
}

async function getSession(id) {
  const session = await sessionRepository.findById(Number(id));
  if (!session) {
    throw new SessionError(404, 'SESSION_NOT_FOUND', 'Game session not found.');
  }
  return session;
}

async function updateSession(id, data) {
  try {
    const session = await sessionRepository.updateById(Number(id), data);
    if (!session) {
      throw new SessionError(404, 'SESSION_NOT_FOUND', 'Game session not found.');
    }
    return session;
  } catch (error) {
    if (error instanceof SessionError) throw error;
    const mapped = mapError(error, 'tournament_sessions', error.fields || {});
    throw new SessionError(mapped.status, mapped.code, mapped.message);
  }
}

async function deleteSession(id) {
  const deleted = await sessionRepository.destroyById(Number(id));
  if (!deleted) {
    throw new SessionError(404, 'SESSION_NOT_FOUND', 'Game session not found.');
  }
}

module.exports = { createSession, listSessions, getSession, updateSession, deleteSession, SessionError };
