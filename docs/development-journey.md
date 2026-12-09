# Development Journey — QuizSpin API

**Team C3 · Section 3-1 · CS 313 Software Engineering 1 · A.Y. 2026-2027**
**Developer:** Allyza G. magas (AllyzaMagas)

One entry per milestone, written the week the milestone was completed, per the CS313 Weeks 11–18 Guide.

---

## M1 — Accounts, passwords, tokens (Week 12)

- **Dates worked and time spent:** 2026-12-08, ~4 hours
- **Goal:** Replace the temporary X-Demo-User header with real login using bcrypt password hashes and JWT access tokens, with role-based access.
- **What I built (files and endpoints):**
  - `src/models/user.js` — added `password_hash`, `withPassword` scope (hides hash by default), `findForLogin()` scope
  - `src/utils/password.js` — bcrypt hash/compare + dummy hash for unknown accounts (no account enumeration)
  - `src/utils/token.js` — HS256 JWT sign/verify
  - `src/errors/app-error.js` — `AppError`, `unauthorized()`, `forbidden()`
  - `src/middlewares/current-user.js` — populates `req.user` from `Authorization: Bearer <token>`
  - `src/middlewares/require-user.js` — 401 without account, 403 with wrong role
  - `src/services/auth.service.js` — register (always PLAYER role, weak-password check), login (same 401 for wrong password and unknown school ID), me
  - `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`, `src/validators/auth.validator.js`
  - Endpoints: `POST /api/v1/auth/register` (201, no password/hash in body, 409 taken school ID, 400 weak password), `POST /api/v1/auth/login` (200 with token, identical 401 for wrong password / unknown school ID), `GET /api/v1/auth/me` (200 with valid token, 401 without / bad token)
  - Migration `20261019000001-create-users.js` — added `password_hash`, changed role enum to `player`/`admin`
  - Seeder — real bcrypt hashes for seeded accounts (demo password `DemoPass123!`)
- **Evidence (PR link and commit hashes):**
  - Commit hashes: `ad3a170` (chore: install deps + env keys), `c62e137` (feat: auth)
  - PR: merged via `merge: week 12 auth (register, login, JWT, roles)` (`b2f9505`)
- **Problem I hit:** Sequelize's `UniqueConstraintError` does not populate `error.constraint`; it only reports `error.fields`. My `constraint-map.js` originally keyed off `error.constraint`, so duplicate school IDs and duplicate seats returned 400 instead of 409.
- **How I solved it:** Rewrote `src/errors/constraint-map.js` to also look up `error.fields` (the violating columns) against a `columnMap`, so a duplicate `school_id`/`email`/`session_code`/`tournament_id+user_id` correctly maps to a 409. Verified by hitting each duplicate path with curl.
- **Decision I made and why:** Password minimum is 8 characters with at least one letter and one digit (`WEAK_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/`). Cost: slightly weaker than requiring a symbol, but easier for students to remember; JWT lifetime 1 hour balances security against frequent re-login.
- **Changes to my design set:** Role enum changed from `host`/`player` to `admin`/`player` to match the guide's PLAYER/ADMIN terminology; ERD updated accordingly.
- **What I would explain to a classmate:** Always run bcrypt.compare even when the account doesn't exist (using a dummy hash), so a missing account and a wrong password take the same time — this prevents account enumeration.

---

## M2 — Question bank (Week 13)

- **Dates worked and time spent:** 2026-12-09, ~3 hours
- **Goal:** Build the question bank with CRUD, pagination, sorting, and one picture upload per question.
- **What I built (files and endpoints):**
  - `src/utils/paginate.js` — `toOffset()` and `envelope()` (`{ data, meta: { page, limit, total, pages } }`)
  - `src/validators/list.validator.js` — `pageRules()` and `sortRules(allowedColumns)`
  - `src/repositories/question.repository.js`, `src/services/question.service.js`, `src/controllers/question.controller.js`, `src/routes/question.routes.js`, `src/validators/question.validator.js`
  - `src/middlewares/upload-cover.js` — multer, one PNG/JPEG, max 1 MB, server-chosen filename, `parseJsonFields()` for multipart JSON-array fields
  - `db/migrations/20261209000007-add-cover-to-questions.js` — added `cover` column to questions
  - `src/middlewares/error-handler.js` — handles multer `LIMIT_FILE_SIZE` (400) and `INVALID_FILE_TYPE` (400)
  - Endpoints: `GET /api/v1/questions` (paginated, sortable by `created_at`/`text`), `POST /api/v1/questions` (admin, 201, cover upload), `GET /api/v1/questions/:id`, `PATCH /api/v1/questions/:id` (admin), `DELETE /api/v1/questions/:id` (admin)
- **Evidence:**
  - Commit hashes: `9420fa3` (feat: question bank), `37631b0` (chore: test uploads cleanup)
  - PR: `merge: week 13 question bank and gameplay` (`5ad3e14`)
- **Problem I hit:** In `multipart/form-data`, JSON-array fields (e.g. `choices`) arrive as strings, so express-validator's `isArray()` failed with "choices must be an array".
- **How I solved it:** Added `parseJsonFields()` in `upload-cover.js` that `JSON.parse()`s configured string fields (tolerating single-quoted arrays) before validation runs. Wrong file type and oversize file both return 400 via the error handler.
- **Decision I made and why:** Picture upload is restricted to admin (`requireUser('admin')`) so only hosts can add question images; file name is server-chosen to avoid collisions and path traversal.
- **Changes to my design set:** Added `cover` column to the `questions` table via a new migration; no ERD change needed.
- **What I would explain to a classmate:** Multer errors surface through Express's error-handling middleware (4 args), so you can map `LIMIT_FILE_SIZE`/`INVALID_FILE_TYPE` to 400 responses in one place.

---

## M3 — Gameplay (Week 13)

- **Dates worked and time spent:** 2026-12-09, ~3 hours
- **Goal:** A game that can be played start to finish: host starts a session, players join (rejoin does not create a second seat), players answer, the server scores, host closes, leaderboard and `/results` show it.
- **What I built (files and endpoints):**
  - `src/services/session.service.js` — `startSession()` (waiting → active, generates six-digit `session_code`, sets `started_at`), `closeSession()` (completed, sets `ended_at`)
  - `src/repositories/answer.repository.js`, `src/services/answer.service.js`, `src/controllers/answer.controller.js`, `src/routes/answer.routes.js`, `src/validators/answer.validator.js`
  - Endpoints: `POST /api/v1/sessions/:id/start` (admin), `POST /api/v1/sessions/:id/close` (admin), `POST /api/v1/answers` (server scores: 10 points per correct answer, `is_correct`, marks `completed` when all questions answered), `GET /api/v1/answers/player/:id`
  - Seat UNIQUE constraint (`tournament_id`, `user_id`) enforces one seat per account per game — rejoin returns 409 `DUPLICATE_SEAT`.
- **Evidence:**
  - Commit hashes: `bc32154` (feat: gameplay), `b5a7fe8` (feat: session/player CRUD)
  - PR: `merge: week 13 question bank and gameplay` (`5ad3e14`)
- **Problem I hit:** Creating a session required `session_code` in the body, but the code is supposed to be auto-generated at start time.
- **How I solved it:** Made `session_code` optional in `session.validator.js`; `createSession()` auto-generates a six-digit code when absent. Verified end-to-end: host creates → starts → player joins → player answers all 5 questions → host closes → `/results?since=<start>` lists the game with `completed: true` and a podium.
- **Decision I made and why:** The server decides the score and completion — the client only submits its answer. `completed` becomes true when the player has answered every question in the tournament.
- **Changes to my design set:** Added `start`/`close` actions to session routes; no table changes.
- **What I would explain to a classmate:** One seat per account per game is enforced at the database level with a UNIQUE constraint, not just in application code, so there are no race-condition double seats.

---

## M4 — Automated tests and server preparation (Week 14)

- **Dates worked and time spent:** 2026-12-09, ~3 hours
- **Goal:** Jest tests on their own database, CORS allowing only listed origins, helmet, and a Render-ready project.
- **What I built (files and endpoints):**
  - `package.json` — `test` / `test:coverage` scripts, jest config (`globalSetup`, `collectCoverageFrom`, coverage reporters)
  - `tests/setup/global-setup.js` — rebuilds `quiz_spin_test` database (migrate + seed) before every run
  - `tests/setup/helpers.js` — `app`, `request` (supertest), `bearer(schoolId)` login helper, `DEMO_PASSWORD`
  - `tests/unit/auth.service.test.js` — register/login/me with mocked bcrypt/jwt/User model
  - `tests/unit/ranking.test.js` — score ranking with shared ranks (mocked repository)
  - `tests/api/auth.test.js` — register/login/me HTTP tests
  - `tests/api/questions.test.js` — question CRUD, pagination, upload, 401/403/400
  - `tests/api/results.test.js` — Hub `/results` contract, 401 without key, `?since=` filter
  - `tests/api/cors.test.js` — CORS allows listed origin, refuses unlisted
  - `src/config/env.js` — test database (`<DB_NAME>_test`), requires `CORS_ORIGINS`, accepts `DATABASE_URL`
  - `src/config/database.js` — supports `DATABASE_URL`
  - `src/app.js` — `cors` (split `CORS_ORIGINS` on commas) + `helmet`
  - `package.json` — `start:render` script (`db:migrate && create-admin && server`)
- **Evidence:**
  - Commit hashes: `78d87d5` (feat: Jest tests, coverage, CORS and helmet), `6c82a14` (merge: week 14)
  - PR: `merge: week 14 tests, CORS, helmet (M4)`
- **Problem I hit:** Jest `globalSetup` must export a function, not call itself immediately; also test DB name needed `_test` suffix.
- **How I solved it:** Changed `module.exports = main` in `global-setup.js`; `env.js` appends `_test` to `DB_NAME` when `NODE_ENV=test`.
- **Decision I made and why:** Line coverage target is ≥60%; achieved 64.23%. Tests use the demo password from the seeder so they run against a freshly seeded test DB.
- **Changes to my design set:** None.
- **What I would explain to a classmate:** `globalSetup` runs once before all tests and rebuilds the test database, so every test suite starts from a clean, known state.

---

## M5 — API documentation and deployment (Week 15)

- **Dates worked and time spent:** 2026-12-09, ~3 hours
- **Goal:** Documented API at `/api/v1/docs/` and a Render-ready blueprint.
- **What I built (files and endpoints):**
  - `src/docs/openapi.yaml` — OpenAPI 3.0.3, version 1.0.0 (matches `package.json`), 26 documented operations, every operation has a summary and at least one response
  - `src/routes/docs.routes.js` — `GET /api/v1/openapi.json` + Swagger UI at `/api/v1/docs/`
  - `tests/api/docs.api.test.js` — OpenAPI JSON served, Swagger UI HTML, version match, ≥15 operations, every operation has summary + response
  - `render.yaml` — Render blueprint (Node web service + PostgreSQL free plan), `startCommand: npm run start:render`, health check `/api/v1/health`
  - `scripts/create-admin.js` — creates first ADMIN from `ADMIN_SCHOOL_ID`/`ADMIN_PASSWORD`, no-op if admin exists
- **Evidence:**
  - Commit hashes: `2cc0b28` (feat: OpenAPI, Swagger UI, render.yaml, create-admin), `2cf7a0d` (merge: week 15)
  - PR: `merge: week 15 OpenAPI, Swagger UI, render.yaml (M5)`
- **Problem I hit:** YAML parse error: "Nested mappings are not allowed in compact mappings" caused by unquoted colons in tag descriptions.
- **How I solved it:** Quoted description strings containing colons (e.g. `"Game sessions: create, start, close."`).
- **Decision I made and why:** Documented all game endpoints (26 operations) well above the 15 minimum; version is read from `package.json` so it can't drift.
- **Changes to my design set:** None.
- **What I would explain to a classmate:** `swagger-ui-express` serves the Swagger UI HTML from the parsed OpenAPI spec; `yaml.parse()` converts `openapi.yaml` to JSON for both `/openapi.json` and the UI.

---

## M6 — Portfolio documents and release (Week 16)

- **Dates worked and time spent:** 2026-12-09, ~4 hours
- **Goal:** Complete SE1 portfolio so someone else can continue the project; tag and release v1.0.0.
- **What I built (files and endpoints):**
  - `docs/technical-spec.md` — purpose, architecture layer table, data/constraints, security decisions, quality numbers, deployment, decisions/rejected alternatives
  - `docs/user-guide.md` — steps for players, hosts, admins; the Hub; common error codes
  - `docs/se2-handoff.md` — base URLs, CORS origin, login/401 handling, cold start, screen-to-endpoint table, known limits
  - `docs/data-dictionary.md` — every table described (generated then hand-described)
  - `docs/api-reference.md` — generated from `openapi.yaml`
  - `CHANGELOG.md` — newest first, version 1.0.0
  - `docs/diagrams/` — `use-case.svg`, `class.svg`, `sequence.svg`, `activity.svg`, `erd.svg`, `architecture.svg`
  - `scripts/make-data-dictionary.js`, `scripts/make-api-reference.js`; `package.json` `docs:dictionary` / `docs:api` scripts
  - `package.json` version set to `1.0.0`
- **Evidence:**
  - Commit hashes: `985548c` (feat: portfolio docs, diagrams, changelog, v1.0.0 release assets), `b91c850` (chore: cleanup)
  - PR: `merge: week 16 portfolio docs, diagrams, changelog (M6)` (`95bc481`)
- **Problem I hit:** Test images from manual API exploration were accidentally staged into `uploads/`.
- **How I solved it:** `git rm --cached` the PNGs, deleted the files, kept only `uploads/.gitkeep` (uploads are gitignored via `uploads/*/*`).
- **Decision I made and why:** Diagrams are SVG (accepted by the guide) so they stay small and editable; no placeholders remain in any document.
- **Changes to my design set:** None.
- **What I would explain to a classmate:** The data dictionary script is descriptive — it only adds tables/columns, so any hand-written descriptions you add are preserved on regeneration.

---

## M7 — Test Report and finish (Weeks 17–18)

- **Dates worked and time spent:** 2026-12-09, ~2 hours
- **Goal:** Write the Test Report from real numbers, clear every red line on the automatic check, complete all journey entries.
- **What I built (files and endpoints):**
  - `TEST-REPORT.md` — real numbers: check scorecard (26 passed, 0 failed), Jest (36 tests, 64.23% coverage), Postman (58 requests, all with `pm.test()`), Line J gameplay-to-end verification
  - `postman/QuizSpin.postman_collection.json` — Collection v2.1, 58 requests across 7 folders, every request has `pm.test()`, variables `baseUrl` and `hubKey`
  - `postman/fixtures/small.png` and `postman/fixtures/notanimage.txt` for upload tests
- **Evidence:**
  - Commit hashes: `e551fbb` (feat: Test Report and Postman collection)
  - PR: merged directly to `main`
- **Problem I hit:** `npm run check` rebuilds the database from scratch, so Postman tests must not depend on leftover data.
- **How I solved it:** The collection uses `baseUrl`/`hubKey` variables and creates its own data (registers a fresh player, creates its own session) rather than relying on seeded IDs where possible.
- **Decision I made and why:** The Postman collection plays a full game to the end (Line J) within the collection itself, so the check's `newman` run can validate Line J on a fresh database.
- **Changes to my design set:** None.
- **What I would explain to a classmate:** `npm run check` shows the same scorecard GitHub runs after every push; run it before every push and treat red lines for unreached milestones as your to-do list, not errors.
