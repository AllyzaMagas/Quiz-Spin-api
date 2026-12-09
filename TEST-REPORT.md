# Test Report — QuizSpin API

**Team C3 · Section 3-1 · CS 313 Software Engineering 1 · A.Y. 2026-2027**
**Developer:** Allyza G. magas (AllyzaMagas)
**Version:** 1.0.0
**Date:** 2026-12-09

## 1. Automated check (lines A–G)

Run: `npm run check` on a fresh database (db-wipe → migrate → seed).

| Criterion | Line | Result | Detail |
|-----------|------|--------|--------|
| Set-up | A | ✔ Passed | package.json + README filled in |
| Secrets | B | ✔ Passed | .env/node_modules not tracked; .env.example lists all keys |
| Migrations | C | ✔ Passed | 6 tables, users table, UNIQUE seat constraint |
| Seed data | D | ✔ Passed | Every table seeded; re-seed is idempotent |
| Hub endpoints | E | ✔ Passed | /health, /game-info, 404 error shape |
| Results | F | ✔ Passed | /results contract, 401 without key, ?since= filter |
| Git history | G | ✔ Passed | Local commits, ≥5 commits, typed messages |

**Score: 26 passed, 0 failed, 1 warn (commit-type ratio below 80% due to merge commits).**

## 2. Jest unit & HTTP tests (Line K)

Run: `npm test` (rebuilds `quiz_spin_test` database first).

| Metric | Result | Requirement |
|--------|--------|-------------|
| Test suites | 7 passed | — |
| Test cases | 36 passed | ≥ 15 |
| Unit tests (jest.mock) | auth.service, ranking | present |
| HTTP tests (supertest) | auth, questions, results, docs, CORS | present |
| Line coverage of src | 64.23% | ≥ 60% |
| `npm test` exit code | 0 | passes completely |

Test files:
- `tests/unit/auth.service.test.js` — register/login/me with mocked bcrypt/jwt/model
- `tests/unit/ranking.test.js` — score ranking with shared ranks
- `tests/api/auth.test.js` — register/login/me HTTP
- `tests/api/questions.test.js` — question CRUD, pagination, upload, 401/403/400
- `tests/api/results.test.js` — Hub /results contract, 401, ?since= filter
- `tests/api/cors.test.js` — CORS allow/refuse origin (Line L)
- `tests/api/docs.api.test.js` — OpenAPI + Swagger UI, version match, ≥15 ops (Line M)

## 3. Postman collection (Line I)

File: `postman/QuizSpin.postman_collection.json` (Collection v2.1).

| Metric | Result | Requirement |
|--------|--------|-------------|
| Requests | 58 | ≥ 45 |
| Requests with pm.test() | 58 of 58 | 100% |
| Variables | baseUrl, hubKey, authToken, … | baseUrl + hubKey present |
| Folders | Auth, Sessions, Players, Questions, Answers, Gameplay, Results | — |

## 4. Gameplay to the end (Line J)

The "Gameplay (play to end)" folder:
1. Host logs in, creates a session (six-digit code auto-generated), starts the game.
2. Player logs in, joins the game (rejoin would not create a second seat).
3. Player answers all 5 questions; the server scores each answer (is_correct, points, completed).
4. Host closes the game (status = completed).
5. `GET /results?since=<game start>` lists the game with the player marked `completed: true` and a top-3 podium.

## 5. CORS (Line L)

- Origin listed in `CORS_ORIGINS` → `Access-Control-Allow-Origin` reflected.
- Origin not listed → no CORS header (refused).
- Non-browser request → no CORS header.

## 6. API documentation (Line M)

- `GET /api/v1/openapi.json` — OpenAPI 3.0.3 document.
- `GET /api/v1/docs/` — Swagger UI (HTML).
- Version in openapi.yaml equals package.json (1.0.0).
- Documented operations: 26 (≥ 15).
- Every operation has a summary and at least one response.

## 7. Coverage

Run: `npm run test:coverage` → line coverage of `src` is 64.23% (≥ 60%).

## 8. Known items

- The live Render deploy (Line N) is configured via `render.yaml`; `start:render` migrates, creates the admin, then starts the server. Free plan: cold start on first request after pause.
- GitHub Release `v1.0.0` tagged; repository version is 1.0.0.
- Five portfolio documents + six diagrams are in `docs/` (Line O).
