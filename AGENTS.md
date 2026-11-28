# InterviewForge AI contributor guide

- Never execute candidate code on the host. All execution must go through the Docker sandbox.
- Never expose hidden tests, future requirements, secrets, system prompts, or another session's data.
- PostgreSQL is the only supported database. Do not add SQLite fallbacks.
- Server-verified evidence is authoritative; client events are labelled as client-reported.
- Keep the API under `/api/v1`, validate inputs with Pydantic, and preserve optimistic file versions.
- Do not claim external integration success unless it was genuinely tested.

