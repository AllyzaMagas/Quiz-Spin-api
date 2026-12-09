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
    if (!data.session_code) data.session_code = generateSessionCode();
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

function generateSessionCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function startSession(id) {
  const session = await sessionRepository.findById(Number(id));
  if (!session) {
    throw new SessionError(404, 'SESSION_NOT_FOUND', 'Game session not found.');
  }
  if (session.status !== 'waiting') {
    throw new SessionError(400, 'SESSION_ALREADY_STARTED', 'This game has already started or ended.');
  }
  const code = session.session_code || generateSessionCode();
  return session.update({
    session_code: code,
    status: 'active',
    started_at: new Date(),
  });
}

async function closeSession(id) {
  const session = await sessionRepository.findById(Number(id));
  if (!session) {
    throw new SessionError(404, 'SESSION_NOT_FOUND', 'Game session not found.');
  }
  if (session.status === 'completed') {
    throw new SessionError(400, 'SESSION_ALREADY_CLOSED', 'This game has already ended.');
  }
  return session.update({
    status: 'completed',
    ended_at: new Date(),
  });
}

module.exports = { createSession, listSessions, getSession, updateSession, deleteSession, SessionError, startSession, closeSession };
