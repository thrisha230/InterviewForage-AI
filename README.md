# InterviewForge AI

Evaluate real engineering skills through AI-powered live coding interviews.

InterviewForge is an evidence-first prototype: a reviewer creates a timed interview, a candidate works in a browser IDE, code runs in a disposable Docker sandbox, distinct Gemini roles guide and observe the session, and a final advisory report cites captured evidence.

## Architecture

```text
React + Monaco ──REST──> FastAPI ──> Supabase PostgreSQL
                              ├────> Gemini Flash
                              └────> restricted Docker container
```

The browser never receives database, Gemini, hidden-test, or admin credentials. Candidate authorization is session-scoped; reviewer authorization uses a short-lived signed token.

## Prerequisites

- Python 3.12
- Node.js 22+
- Docker Desktop / Docker Engine
- Supabase PostgreSQL project
- Gemini API key and a Flash model verified for that key

## Setup on Windows PowerShell

The complete local stack (PostgreSQL, migrated/seeded API, and frontend) starts with:

```powershell
$env:ADMIN_API_KEY="choose-a-reviewer-key"
$env:SECRET_KEY="choose-a-long-random-signing-secret"
docker build -t interview-python-sandbox:latest ./sandbox
docker compose up --build
```

Open `http://localhost:5173`. PostgreSQL data is persisted in the `postgres_data` Docker volume. Gemini features additionally require `GEMINI_API_KEY` and `GEMINI_MODEL`; the application does not claim AI availability without them.

The reviewer workspace has separate pages for the overview, interviews, invitations, and the challenge library. Open an interview to switch between its evidence and assessment pages.

The PostgreSQL schema is defined in `backend/migrations/versions`. To generate SQL for inspection or deployment review, run `docker compose run --rm --no-deps backend alembic upgrade head --sql`. The browser uses the API for database access.

For a manual setup against an existing PostgreSQL/Supabase database:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
# Fill DATABASE_URL, GEMINI_API_KEY, GEMINI_MODEL, SECRET_KEY and ADMIN_API_KEY.

docker build -t interview-python-sandbox:latest ./sandbox

Set-Location backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
python ../scripts/seed_database.py
uvicorn app.main:app --reload --port 8000
```

In a second terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open frontend `http://localhost:5173`, API docs `http://localhost:8000/docs`, or reviewer dashboard `http://localhost:5173/dashboard`.

For Supabase, prefer the session pooler URL when direct IPv6 connectivity is unavailable. Keep SSL enabled. Use a least-privilege database role and do not expose interview tables through public PostgREST policies.

## Verification

```powershell
Set-Location backend; .\.venv\Scripts\python -m pytest
Set-Location ../frontend; npm run build
```

The current implementation automates authentication, workspace isolation, diffs, evidence persistence, Docker invocation, Gemini calls, structured report validation, and deterministic weighted scoring. It does not simulate Docker, Gemini, Supabase, or successful test results when those services are unavailable.

## Security and limitations

Docker uses no network, a non-root user, dropped capabilities, read-only root filesystem, resource limits, bounded output, fixed commands, and forced cleanup. This is suitable for a controlled take-home prototype, not by itself for a public hostile-code service. Reports are advisory and require human review. See [security](docs/SECURITY.md), [architecture](docs/ARCHITECTURE.md), and [limitations](docs/LIMITATIONS.md).

