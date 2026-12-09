# Data Dictionary

Auto-generated from the database schema. Every table in the build is described below.

## answers

Rows: 17

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| answer_id | integer | NO | nextval('answers_answer_id_seq'::regclass) | Primary key |
| tournament_player_id | integer | NO | - | Seat that gave the answer (FK to tournament_players) |
| question_id | integer | NO | - | Question answered (FK to questions) |
| answer | character varying | NO | - | The player's submitted answer |
| is_correct | boolean | NO | - | Whether the answer matches correct_answer (server-scored) |
| answered_at | timestamp with time zone | NO | now() | When the answer was submitted |

## questions

Rows: 5

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| question_id | integer | NO | nextval('questions_question_id_seq'::regclass) | Primary key |
| tournament_id | integer | NO | - | Tournament this question belongs to (FK to tournaments) |
| text | text | NO | - | The question text |
| choices | jsonb | NO | - | Answer choices as a JSON array |
| correct_answer | character varying | NO | - | The correct choice |
| created_at | timestamp with time zone | NO | now() | When the question was created |
| cover | character varying | YES | - | Uploaded picture file name (stored under /uploads) |

## tournament_players

Rows: 4

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| tournament_player_id | integer | NO | nextval('tournament_players_tournament_player_id_seq'::regclass) | Primary key (the seat) |
| tournament_id | integer | NO | - | Tournament/game (FK to tournaments) |
| user_id | integer | NO | - | Player account (FK to users) |
| nickname | character varying | NO | - | Nickname used in this game |
| score | integer | NO | 0 | Final score (10 points per correct answer) |
| completed | boolean | NO | false | True when the player answered every question |
| joined_at | timestamp with time zone | NO | now() | When the player joined |

UNIQUE (tournament_id, user_id) — one seat per account per game.

## tournament_sessions

Rows: 1

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| session_id | integer | NO | nextval('tournament_sessions_session_id_seq'::regclass) | Primary key |
| tournament_id | integer | NO | - | Tournament (FK to tournaments) |
| session_code | character varying | NO | - | Six-digit join code shown to players |
| status | USER-DEFINED | NO | 'waiting'::enum_tournament_sessions_status | waiting / active / completed |
| started_at | timestamp with time zone | YES | - | When the host started the game |
| ended_at | timestamp with time zone | YES | - | When the host closed the game |
| created_at | timestamp with time zone | NO | now() | When the session row was created |

## tournaments

Rows: 1

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| tournament_id | integer | NO | nextval('tournaments_tournament_id_seq'::regclass) | Primary key |
| title | character varying | NO | - | Tournament title |
| description | text | YES | - | Tournament description |
| created_at | timestamp with time zone | NO | now() | When created |
| updated_at | timestamp with time zone | NO | now() | When last updated |

## users

Rows: 5

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| user_id | integer | NO | nextval('users_user_id_seq'::regclass) | Primary key |
| school_id | character varying | NO | - | SorSU school ID (unique login identifier) |
| full_name | character varying | NO | - | Player's full name |
| email | character varying | NO | - | Email address (unique) |
| password_hash | character varying | NO | - | bcrypt hash (hidden by default) |
| role | USER-DEFINED | NO | 'player'::enum_users_role | player or admin |
| created_at | timestamp with time zone | NO | now() | When created |
| updated_at | timestamp with time zone | NO | now() | When last updated |
