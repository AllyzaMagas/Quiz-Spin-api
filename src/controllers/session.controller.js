// Translates between HTTP and the session service. No SQL, no business rules.
const sessionService = require('../services/session.service');

async function createSession(req, res, next) {
  try {
    const session = await sessionService.createSession(req.body);
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
}

async function listSessions(req, res, next) {
  try {
    const sessions = await sessionService.listSessions();
    res.status(200).json(sessions);
  } catch (error) {
    next(error);
  }
}

async function getSession(req, res, next) {
  try {
    const session = await sessionService.getSession(req.params.id);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

async function updateSession(req, res, next) {
  try {
    const session = await sessionService.updateSession(req.params.id, req.body);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

async function deleteSession(req, res, next) {
  try {
    await sessionService.deleteSession(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

async function startSession(req, res, next) {
  try {
    const session = await sessionService.startSession(req.params.id);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

async function closeSession(req, res, next) {
  try {
    const session = await sessionService.closeSession(req.params.id);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createSession,
  listSessions,
  getSession,
  updateSession,
  deleteSession,
  startSession,
  closeSession,
};
