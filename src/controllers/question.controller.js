// Translates between HTTP and the question service. No SQL, no business rules.
const questionService = require('../services/question.service');

async function listQuestions(req, res, next) {
  try {
    const result = await questionService.listQuestions({
      page: req.query.page,
      limit: req.query.limit,
      sort: req.query.sort,
      order: req.query.order,
    });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function getQuestion(req, res, next) {
  try {
    const question = await questionService.getQuestion(req.params.id);
    res.status(200).json(question);
  } catch (error) {
    next(error);
  }
}

async function createQuestion(req, res, next) {
  try {
    // Multer stores the uploaded file in req.file; persist its server-chosen
    // name as the question's cover picture.
    if (req.file) req.body.cover = req.file.filename;
    // In multipart requests JSON-array fields arrive as strings.
    if (typeof req.body.choices === 'string') {
      req.body.choices = JSON.parse(req.body.choices);
    }
    const question = await questionService.createQuestion(req.body);
    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
}

async function updateQuestion(req, res, next) {
  try {
    if (req.file) req.body.cover = req.file.filename;
    if (typeof req.body.choices === 'string') {
      req.body.choices = JSON.parse(req.body.choices);
    }
    const question = await questionService.updateQuestion(req.params.id, req.body);
    res.status(200).json(question);
  } catch (error) {
    next(error);
  }
}

async function deleteQuestion(req, res, next) {
  try {
    await questionService.deleteQuestion(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
