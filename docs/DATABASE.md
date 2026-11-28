# Database

The PostgreSQL schema uses UUID primary keys, timezone-aware timestamps, JSONB for structured evidence, foreign keys, cascading session-owned records, and a unique report per interview. Migration `0001_initial` creates candidates, challenges, sessions, workspace files, snapshots, messages, events, test runs, assistant logs, and reports.

All candidate data access must include the authenticated session ID. The application connects with `postgresql+psycopg`, pre-ping pooling, and SSL for configured Supabase URLs. Migrations must be applied forward; no workflow resets an existing database.

