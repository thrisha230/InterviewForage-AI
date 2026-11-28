# Progress

## Assessment validation follow-up

- Enforced the six fixed rubric categories and weights, session-scoped evidence citations, and a 70% weighted evidence-coverage threshold for publishing an overall score.
- Added reviewer-visible coverage and evidence IDs. Existing reports without coverage metadata still render.
- Live Gemini report generation and PostgreSQL persistence remain unverified.

## Assignment specification follow-up

- The assignment PDF is still absent. The pasted specification is the available requirements source.
- Added candidate workspace task metadata, a server-derived countdown, midpoint requirement reveal on workspace polling, and conditional database updates to prevent duplicate start, midpoint, or finish events.
- Connected the Engineering Manager, Technical Lead, and Coding Assistant roles to the candidate message composer.
- Remaining: trusted initial-fix verification trigger, the full phase sequence, isolated evaluator suites, full assessment rubric and coverage checks, and browser end-to-end verification. Supabase, Gemini, and Docker require working external configuration.

## 2026-11-24

- Phase 1: complete. Repository, Vite/React, Tailwind, FastAPI, environment templates, and dependency lock established.
- Phase 2: implemented pending real Supabase migration verification.
- Phase 3: interview authentication, creation, joining, start, isolated workspace access, and versioned saving implemented.
- Phase 4: Monaco IDE, explorer, save flow, terminal surface, and AI panel implemented.
- Phase 5: Docker-only restricted executor implemented; runtime verification blocked because Docker is unavailable.
- Phase 6: distinct Gemini roles, assistant guardrails, and structured SDK calls implemented; connectivity blocked pending credentials/model verification.
- Phase 7: server/client evidence provenance, diffs, execution events, and timeline persistence implemented.
- Phase 8: structured report validation, evidence-ID checking, and deterministic coverage-aware scoring implemented.
- Verification: backend 5/5 unit tests passed on Python 3.14; frontend production build passed. External integration and browser E2E remain pending.
- Blockers found: assignment PDF absent, Docker unavailable, Python 3.12 unavailable (3.14 installed), no credentials supplied.
- Repository conventions, environment templates, backend/frontend foundations, and documentation started.

