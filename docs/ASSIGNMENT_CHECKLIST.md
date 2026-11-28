# Assignment checklist

| Requirement | Status | Evidence |
|---|---|---|
| React/Vite/TypeScript/Tailwind/Monaco | Implemented, build passed | `frontend/` |
| FastAPI, Pydantic, SQLAlchemy, Psycopg, Alembic | Implemented, imports tested | `backend/` |
| PostgreSQL UUID/JSONB schema | Implemented, external migration pending | migration `0001` |
| Session auth and isolated workspace | Implemented | API and security modules |
| Docker-only execution | Implemented, runtime blocked | `docker_executor.py`, no Docker host |
| Distinct Gemini roles | Implemented, connectivity blocked | role prompts and service |
| Evidence and diffs | Implemented | events, snapshots, unified diff |
| Structured advisory assessment | Implemented, connectivity blocked | Pydantic schema/report endpoint |
| Backend automated tests | 5 passed on Python 3.14 | `backend/tests` |
| Frontend production build | Passed | Vite build |
| Browser E2E | Not implemented | remaining work |
| Full end-to-end external verification | Blocked | credentials, Docker, Python 3.12 |

