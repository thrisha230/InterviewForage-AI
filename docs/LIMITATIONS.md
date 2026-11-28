# Known limitations

- The assignment PDF was not present; implementation follows the supplied textual brief.
- Supabase migrations/connectivity and Gemini model availability require user-provided credentials and remain unverified.
- Docker Engine is absent on the current machine, so sandbox build/integration tests remain unverified.
- The current machine has Python 3.14, not the required Python 3.12; backend unit tests passed on 3.14 only.
- Browser end-to-end tests and full reviewer creation/report screens are not yet implemented.
- Rate limiting is bounded at execution concurrency but does not yet use a distributed request limiter.
- Pytest pass/fail counts currently rely on concise output parsing; production code should consume a structured pytest report.

