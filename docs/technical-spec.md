# Technical Specification — QuizSpin API

**Team C3 · Section 3-1 · CS 313 Software Engineering 1 · A.Y. 2026-2027**
**Developer:** Allyza G. magas (AllyzaMagas)
**Version:** 1.0.0

## Purpose and scope

QuizSpin is a tournament quiz game for the SorSU Bulan Campus library. A host creates a game session and shows a six-digit join code; players join with a nickname, answer every question, and the server scores each answer. When the host closes the game, the leaderboard and the Hub `/results` endpoint show the finished game with every player's score and a top-3 podium.

This API is the backend for QuizSpin. It exposes the Hub Contract endpoints (`/health`, `/game-info`, `/results`) plus the game's own CRUD and gameplay endpoints, all under `/api/v1`.

## Architecture

The API is layered: routes → controllers → services → repositories → database. Express 5 runs on Node.js 22, Sequelize 6 talks to PostgreSQL, and the central error handler guarantees one error shape for every failed request.

| Layer | Responsibility | Example files |
|-------|----------------|---------------|
| Routes | URL → controller mapping, input validation | `src/routes/*.js` |
| Controllers | HTTP request/response translation | `src/controllers/*.js` |
| Services | Business rules, no SQL | `src/services/*.js` |
| Repositories | Database access (models/raw SQL) | `src/repositories/*.js` |
| Models | Sequelize table definitions | `src/models/*.js` |
| Middlewares | Auth, error handling, uploads, CORS | `src/middlewares/*.js` |

## Data and constraints

Six tables: `users`, `tournaments`, `questions`, `answers`, `tournament_sessions`, `tournament_players`.

- `users`: `user_id` PK, `school_id` UNIQUE, `email` UNIQUE, `password_hash`, `role` (player/admin).
- `tournament_players`: UNIQUE (`tournament_id`, `user_id`) — one seat per account per game.
- `questions`: `choices` JSONB, `correct_answer`, optional `cover` picture.
- `tournament_sessions`: `session_code` UNIQUE (six digits), `status` (waiting/active/completed).
- `answers`: one row per player per question, `is_correct` scored by the server.

See `docs/data-dictionary.md` for the full schema.

## Security decisions

- Passwords are stored as bcrypt hashes; the hash is hidden by default and only read for login (`withPassword` scope).
- JWT (HS256) access tokens, 1-hour lifetime, passed as `Authorization: Bearer <token>`.
- `POST /auth/register` always assigns the PLAYER role, even if the body requests ADMIN.
- Wrong password and unknown school ID return the same 401 (no account enumeration).
- `GET /results` requires the `X-Hub-Key` header; results are never public.
- CORS allows only origins listed in `CORS_ORIGINS`.
- Role-based guards: admin-only endpoints return 403 for non-admins.
- `current-user.js` refuses to load in production (no temporary demo header in prod).

## Quality numbers

- Jest: 36 tests, passing; line coverage of `src` is above 60%.
- Postman collection: 45+ requests, every request with `pm.test()`, plays a game to the end.
- Automatic check: all lines A–G green on a fresh database.

## Deployment

Render blueprint (`render.yaml`): Node.js web service + PostgreSQL database. Builds with `npm ci`, starts with `npm run start:render` (migrate → create-admin → server). Health check: `/api/v1/health`. Free plan, so the first request after a pause is slow (cold start).

## Decisions and rejected alternatives

| Decision | Reason | Rejected alternative |
|----------|--------|----------------------|
| Sequelize + PostgreSQL | Relational data, migrations, seed tracking | MongoDB (no schema/migrations) |
| bcrypt + JWT | Industry-standard login, stateless tokens | Sessions/cookies (harder to scale) |
| Server-side scoring | Client cannot fake its score | Client-decided score (insecure) |
| Six-digit session code | Short enough to write on a library whiteboard | UUID (too long to share) |
| UNIQUE(tournament_id, user_id) | Enforces one seat per account per game at the DB level | Application-only check (race conditions) |
