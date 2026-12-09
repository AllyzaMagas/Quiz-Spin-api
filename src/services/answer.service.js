// Gameplay scoring. The server decides the score - the client never does.
// Knows nothing about HTTP.
const {
  TournamentPlayer,
  Question,
  Answer,
} = require('../models');
const answerRepository = require('../repositories/answer.repository');
const { mapError } = require('../errors/constraint-map');

const POINTS_PER_CORRECT = 10;

class AnswerError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function submitAnswer(data) {
  const { tournament_player_id, question_id, answer } = data;

  const seat = await TournamentPlayer.findByPk(Number(tournament_player_id));
  if (!seat) {
    throw new AnswerError(404, 'SEAT_NOT_FOUND', 'Player seat not found.');
  }

  const question = await Question.findByPk(Number(question_id));
  if (!question) {
    throw new AnswerError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  if (question.tournament_id !== seat.tournament_id) {
    throw new AnswerError(400, 'MISMATCHED_TOURNAMENT',
      'That question does not belong to this game.');
  }

  // A player may answer each question only once (re-answer does not change score).
  const existing = await answerRepository.findByPlayerAndQuestion(
    seat.tournament_player_id, question.question_id);
  if (existing) {
    throw new AnswerError(409, 'DUPLICATE_ANSWER', 'You already answered this question.');
  }

  const isCorrect = String(answer).trim() === String(question.correct_answer).trim();

  let created;
  try {
    created = await answerRepository.create({
      tournament_player_id: seat.tournament_player_id,
      question_id: question.question_id,
      answer: String(answer).trim(),
      is_correct: isCorrect,
    });
  } catch (error) {
    const mapped = mapError(error, 'answers', error.fields || {});
    throw new AnswerError(mapped.status, mapped.code, mapped.message);
  }

  // Score: 10 points per correct answer.
  let newScore = seat.score || 0;
  if (isCorrect) newScore += POINTS_PER_CORRECT;

  // Completion: finished when the player answered every question in the game.
  const totalQuestions = await Question.count({ where: { tournament_id: seat.tournament_id } });
  const answered = await answerRepository.countByPlayer(seat.tournament_player_id);
  const completed = answered >= totalQuestions;

  await seat.update({ score: newScore, completed });

  return {
    answer_id: created.answer_id,
    question_id: created.question_id,
    answer: created.answer,
    is_correct: created.is_correct,
    points_earned: isCorrect ? POINTS_PER_CORRECT : 0,
    score: newScore,
    completed,
  };
}

async function listAnswersForPlayer(tournamentPlayerId) {
  return answerRepository.findAllForPlayer(tournamentPlayerId);
}

module.exports = { submitAnswer, listAnswersForPlayer, AnswerError, POINTS_PER_CORRECT };
