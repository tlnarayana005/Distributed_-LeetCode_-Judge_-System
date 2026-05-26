# REST API Design

## Authentication

### POST /api/v1/auth/register
- Request: `{ email, displayName, password }`
- Response: `{ user, token }`
- Roles: public

### POST /api/v1/auth/login
- Request: `{ email, password }`
- Response: `{ user, token }`
- Roles: public

## Submissions

### POST /api/v1/submissions
- Request: `{ userId, problemId, language, sourceCode, contestId? }`
- Response: `{ submissionId, status }`
- Roles: authenticated

### GET /api/v1/submissions/{id}
- Response: submission details and verdict history
- Roles: authenticated

## Problems

### GET /api/v1/problems
- Query: filtering, tags, pagination
- Response: list of problems

### GET /api/v1/problems/{slug}
- Response: full problem statement and metadata

## Contests

### GET /api/v1/contests
- Response: active and upcoming contests

### GET /api/v1/contests/{slug}
- Response: contest details and problem list

## Leaderboard

### GET /api/v1/leaderboard/{contestId}
- Response: ranked contest entries with pagination

## Health

### GET /api/v1/health
- Response: `{ status: 'ok' }`
