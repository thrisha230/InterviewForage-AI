# Architecture

```mermaid
flowchart LR
  B[Candidate browser] -->|session token + REST| A[FastAPI]
  R[Reviewer browser] -->|reviewer JWT + REST| A
  A --> P[(Supabase PostgreSQL)]
  A --> G[Gemini Flash]
  A --> D[Docker Engine]
  D --> S[Disposable Python sandbox]
```

FastAPI is the trust boundary. It authorizes every session-scoped query, records server evidence, restricts candidate-originated events, controls approved execution commands, supplies bounded evidence to each Gemini role, and validates report JSON with Pydantic.

Interview states are `created → active → completed`; invalid transitions return HTTP 409. Workspace writes use optimistic versions and create unified-diff snapshots transactionally.

