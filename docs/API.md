# API

Base path: `/api/v1`. Interactive OpenAPI documentation is at `/docs`.

- Public: `GET /health`, `GET /ready`, `POST /auth/login`, `POST /interviews/join`.
- Reviewer: challenges, interview creation/listing, evidence timeline, and report generation/viewing.
- Candidate session: start/finish, files and snapshots, run/test, messages, and allowed client events.
- AI: `/{manager|technical-lead|assistant}/chat`; each role has a distinct system instruction and evidence scope.

Bearer tokens are required for reviewer and candidate routes. Errors use proper HTTP status codes and safe `detail` text.

New assessment reports store weighted rubric coverage in `report_data.coverage_percent`. A category can be scored only with an eligible server-verified citation from the session. An overall score requires at least 70% coverage and averages the available scores using their rubric weights. Missing categories of evidence do not count as zero.
