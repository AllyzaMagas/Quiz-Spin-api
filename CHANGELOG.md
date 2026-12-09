# Changelog — QuizSpin API

## [1.0.0] — 2026-12-09
- First public release (tagged `v1.0.0`)
- Hub Contract endpoints: `/health`, `/game-info`, `/results`
- Auth: register, login, JWT, roles (PLAYER/ADMIN), current user
- Question bank: CRUD, pagination, sorting, picture upload
- Gameplay: sessions (start/close), player seats, server-scored answers, completion
- OpenAPI spec + Swagger UI at `/api/v1/docs/` (26 operations)
- Jest tests (36 tests, >60% line coverage), CORS, helmet
- Render blueprint (`render.yaml`) and `start:render` script
- Five portfolio documents and six diagrams

## [0.1.0] — 2026-10-19
- Foundation: users, tournaments, questions, answers, sessions, players tables
- Seed data: finished game with 3+ completed players
- `/health`, `/game-info`, `/results` Hub Contract endpoints
- Central error handling and validation

## [0.0.1] — 2026-10-01
- Initial project setup: Express 5, PostgreSQL, Sequelize, package.json, README
