# User Guide — QuizSpin API

**Team C3 · Section 3-1 · QuizSpin, a tournament game for the SorSU Bulan Campus library**

## What QuizSpin is

QuizSpin is a quiz tournament played in the library. A host starts a game and shows a six-digit session code. Players join with that code and a nickname, then answer every question. The server scores each answer (the client never decides the score). When the host closes the game, the leaderboard and the Hub `/results` endpoint show the finished game with every player's score and a top-3 podium.

## For players

1. Get the six-digit session code from the host.
2. Join the game: `POST /api/v1/players` with `tournament_id`, `user_id`, and `nickname`.
   - Rejoining with the same account does not create a second seat (one seat per account per game).
3. Answer each question: `POST /api/v1/answers` with `tournament_player_id`, `question_id`, and your answer.
   - The server marks each answer correct or wrong and adds 10 points per correct answer.
   - You may answer each question only once.
4. When you have answered every question, you are marked `completed: true`.

## For hosts

1. Log in as an admin account.
2. Create a session: `POST /api/v1/sessions` with `tournament_id`. A six-digit `session_code` is generated automatically.
3. Start the game: `POST /api/v1/sessions/:id/start` (status becomes `active`).
4. Show players the session code so they can join.
5. When everyone has finished, close the game: `POST /api/v1/sessions/:id/close` (status becomes `completed`).
6. Read the results: `GET /api/v1/results` with the `X-Hub-Key` header.

## For admins

- Manage questions: `POST/GET/PATCH/DELETE /api/v1/questions` (picture upload supported).
- Manage sessions and players via the session and player endpoints.
- Create the first admin account with `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` on Render.

## The Hub

The Library Game Hub reads finished games at `GET /api/v1/results` using the `X-Hub-Key` header. It also calls `GET /health` and `GET /game-info` to check the API and describe the build. Results are never public — they are exchanged for real library services.

## Common error codes

| Code | HTTP | Meaning |
|------|------|---------|
| AUTH_REQUIRED | 401 | No or invalid bearer token |
| INVALID_CREDENTIALS | 401 | Wrong school id or password |
| FORBIDDEN | 403 | You need the admin role |
| VALIDATION_ERROR | 400 | Invalid request body |
| DUPLICATE_SCHOOL_ID | 409 | Account already exists |
| DUPLICATE_EMAIL | 409 | Email already in use |
| DUPLICATE_SEAT | 409 | Account already has a seat in this game |
| DUPLICATE_SESSION_CODE | 409 | Session code already exists |
| DUPLICATE_ANSWER | 409 | You already answered this question |
| INVALID_FILE_TYPE | 400 | Only PNG/JPEG images allowed |
| FILE_TOO_LARGE | 400 | Picture over 1 MB |
| NOT_FOUND | 404 | No route for that address |
| INTERNAL_ERROR | 500 | Server fault |

## What "completed" means

A player completed the game when they answered every question in the tournament, whether or not the answers were correct.
