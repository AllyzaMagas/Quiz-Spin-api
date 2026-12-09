# SE2 Handoff — QuizSpin API

**Team C3 · Section 3-1 · CS 313 Software Engineering 1**
**Developer:** Allyza G. magas (AllyzaMagas) · **Version:** 1.0.0

## Base URLs

- Local development: `http://localhost:3001/api/v1`
- Live Render service: `https://quiz-spin-api.onrender.com/api/v1` (see README for the current live address)

## CORS origin to add

The API accepts only origins listed in `CORS_ORIGINS`. On your frontend, add:

```
CORS_ORIGINS=http://localhost:5173
```

For production, add your frontend's Render/Vercel/Netlify origin to `CORS_ORIGINS` in the Render dashboard environment variables.

## Login and 401 handling

- Log in: `POST /api/v1/auth/login` with `school_id` and `password`. Returns a JWT.
- Send the token on protected requests: `Authorization: Bearer <token>`.
- Tokens expire after 1 hour (`JWT_EXPIRES_IN=1h`).
- Any 401 means: no token, an invalid token, or an expired token. Redirect to login and re-authenticate.
- Wrong password and unknown school ID both return 401 (no account enumeration).

## Cold start

The live Render service runs on the free plan. After a period of inactivity, the first request spins the service back up and is slow (a cold start). `/api/v1/health` is used as Render's health check. Warn users that the first load may take 30+ seconds.

## Screen-to-endpoint table

| Screen | Endpoint | Method | Notes |
|--------|----------|--------|-------|
| Health check | `/api/v1/health` | GET | Database "up" |
| Game info | `/api/v1/game-info` | GET | Slug, name, version, player limits |
| Register | `/api/v1/auth/register` | POST | Role always PLAYER |
| Login | `/api/v1/auth/login` | POST | Returns JWT |
| My account | `/api/v1/auth/me` | GET | Needs bearer token |
| Create session | `/api/v1/sessions` | POST | Admin; code auto-generated |
| Start game | `/api/v1/sessions/:id/start` | POST | Admin; sets status active |
| Close game | `/api/v1/sessions/:id/close` | POST | Admin; sets status completed |
| Join game | `/api/v1/players` | POST | One seat per account per game |
| Answer question | `/api/v1/answers` | POST | Server scores |
| Question bank | `/api/v1/questions` | GET | Paginated, sortable |
| Results (Hub) | `/api/v1/results` | GET | Needs X-Hub-Key |
| API docs | `/api/v1/docs/` | GET | Swagger UI |
| OpenAPI | `/api/v1/openapi.json` | GET | OpenAPI 3.0 |

## Known limits

- Free plan Render: cold start on first request after pause; the service may sleep after inactivity.
- Pictures: one PNG or JPEG per question, max 1 MB.
- Session code: six digits, auto-generated.
- A player may answer each question only once.
- One seat per account per game (enforced by UNIQUE constraint).
- `current-user.js` (demo header) is disabled in production.
