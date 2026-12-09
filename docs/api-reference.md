# API Reference

Auto-generated from the OpenAPI specification (QuizSpin API v1.0.0).

Backend API for QuizSpin, a tournament game for the SorSU Bulan Campus library.

## GET /health

**Summary:** Check that the API is up and can reach the database.

### Responses

- **200** API healthy, database up
- **503** Database down

---

## GET /game-info

**Summary:** Describe this build (slug, name, team, developer, version, player limits).

### Responses

- **200** Game info object

---

## GET /results

**Summary:** Finished games, every player, and the top 3. Needs the X-Hub-Key header.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| since | query | No | string | Return only games that ended after this moment. |

### Responses

- **200** Results in the Hub Contract format
- **401** Missing or invalid X-Hub-Key

---

## POST /auth/register

**Summary:** Register a new account (always a PLAYER role).

### Request body

- Content-Type: application/json

### Responses

- **201** Account created
- **400** Weak password or invalid input
- **409** School id or email already taken

---

## POST /auth/login

**Summary:** Log in with school id and password, returns a JWT.

### Request body

- Content-Type: application/json

### Responses

- **200** Token issued
- **401** Invalid school id or password

---

## GET /auth/me

**Summary:** The account of the bearer-token holder.

### Responses

- **200** The current account
- **401** No or invalid token

---

## GET /sessions

**Summary:** List all game sessions.

### Responses

- **200** Array of sessions

---

## POST /sessions

**Summary:** Create a game session (host). Session code is auto-generated.

### Request body

- Content-Type: application/json

### Responses

- **201** Session created
- **401** Not logged in
- **403** Not an admin
- **409** Duplicate session code

---

## GET /sessions/{id}

**Summary:** Get a game session by id.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** The session
- **404** Not found

---

## PATCH /sessions/{id}

**Summary:** Update a session (host/admin).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** Updated session
- **404** Not found

---

## DELETE /sessions/{id}

**Summary:** Delete a session (host/admin).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **204** Deleted
- **404** Not found

---

## POST /sessions/{id}/start

**Summary:** Start a game session (sets status active, started_at, code).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** Session started
- **400** Already started or ended
- **401** Not logged in
- **403** Not an admin
- **404** Not found

---

## POST /sessions/{id}/close

**Summary:** Close a finished game session (sets status completed, ended_at).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** Session closed
- **400** Already closed
- **401** Not logged in
- **403** Not an admin
- **404** Not found

---

## GET /players

**Summary:** List all player seats.

### Responses

- **200** Array of players

---

## POST /players

**Summary:** Add a player seat to a game (one seat per account per game).

### Request body

- Content-Type: application/json

### Responses

- **201** Seat created
- **409** Duplicate seat

---

## GET /players/tournament/{tournamentId}

**Summary:** List seats for a tournament.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| tournamentId | path | Yes | integer |  |

### Responses

- **200** Array of seats

---

## GET /players/{id}

**Summary:** Get a player seat by id.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** The seat
- **404** Not found

---

## PATCH /players/{id}

**Summary:** Update a player seat (score, completed, nickname).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** Updated seat
- **404** Not found

---

## DELETE /players/{id}

**Summary:** Remove a player seat.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **204** Deleted
- **404** Not found

---

## GET /questions

**Summary:** List questions, paginated and sortable.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| page | query | No | integer |  |
| limit | query | No | integer |  |
| sort | query | No | string |  |
| order | query | No | string |  |

### Responses

- **200** Paginated envelope of questions

---

## POST /questions

**Summary:** Create a question with an optional cover picture (admin).

### Request body

- Content-Type: multipart/form-data

### Responses

- **201** Question created
- **400** Invalid input or bad file
- **401** Not logged in
- **403** Not an admin

---

## GET /questions/{id}

**Summary:** Get a question by id.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** The question
- **404** Not found

---

## PATCH /questions/{id}

**Summary:** Update a question (admin).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **200** Updated question
- **404** Not found

---

## DELETE /questions/{id}

**Summary:** Delete a question (admin).

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| id | path | Yes | integer |  |

### Responses

- **204** Deleted
- **404** Not found

---

## POST /answers

**Summary:** Submit an answer; the server scores it (client never decides).

### Request body

- Content-Type: application/json

### Responses

- **201** Answer recorded with score
- **400** Invalid input
- **401** Not logged in
- **409** Already answered this question

---

## GET /answers/player/{tournamentPlayerId}

**Summary:** List a player's answers in a game.

### Parameters

| Name | In | Required | Type | Description |
|------|----|----------|------|-------------|
| tournamentPlayerId | path | Yes | integer |  |

### Responses

- **200** Array of answers

---

