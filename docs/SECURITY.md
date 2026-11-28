# Security

Threats include cross-session access, leaked secrets, prompt injection, path traversal, denial of service, and malicious candidate code.

Controls include random hashed interview tokens, expirations, signed reviewer sessions, per-query session checks, restricted CORS, validated request sizes, no frontend secrets, PostgreSQL parameterization, evidence provenance, guardrails, Pydantic structured AI output, evidence-ID validation, and deterministic scoring.

Execution containers are ephemeral, non-root, network-disabled, capability-free, read-only except bounded tmpfs, PID/CPU/memory/time/output constrained, and never receive secrets or the Docker socket. No host execution fallback exists. Docker isolation alone is not a sufficient production boundary for anonymous hostile workloads; use hardened microVMs and a dedicated execution plane for public deployment.

Candidate code and messages are explicitly treated as untrusted prompt data. Gemini free-tier data handling should be reviewed against the organization's privacy requirements before real candidate use.

