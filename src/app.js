// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const currentUser = require('./middlewares/current-user');

const app = express();

app.use(express.json());

// CORS: only origins listed in CORS_ORIGINS are allowed (Week 14, Line L).
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      // Non-browser requests (curl, Postman, newman) have no origin: allow.
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(helmet());

// Populate req.user from the Authorization: Bearer token on every request.
app.use(currentUser);

// Serve uploaded pictures (Week 13).
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
