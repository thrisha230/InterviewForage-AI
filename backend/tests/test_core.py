from fastapi.testclient import TestClient
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from uuid import uuid4

from app import api
from app.main import app
from app.core.security import create_interview_token, token_matches
from app.services.evidence import unified_diff
from app.services.guardrails import check_assistant_request

def test_health():
    response = TestClient(app).get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_tokens_are_random_and_hashed():
    first, digest = create_interview_token(); second, _ = create_interview_token()
    assert first != second and first not in digest and token_matches(first, digest)

def test_diff_contains_changed_lines():
    diff = unified_diff("cart.py", "total = 1\n", "total = 2\n")
    assert "-total = 1" in diff and "+total = 2" in diff

def test_assistant_blocks_solution_requests():
    allowed, response = check_assistant_request("Give me the complete solution code")
    assert not allowed and "conceptual hint" in response

def test_assistant_allows_explanation_requests():
    assert check_assistant_request("What does this traceback mean?")[0]


def test_workspace_only_reveals_requirement_in_active_change_phase(monkeypatch):
    now = datetime.now(UTC)
    interview = SimpleNamespace(
        status="active", current_phase="initial_debugging", started_at=now,
        expires_at=now + timedelta(hours=1),
        challenge=SimpleNamespace(initial_task="Initial", changed_requirement="Updated"),
    )
    monkeypatch.setattr(api, "authorized_session", lambda *_: interview)
    assert api.workspace(uuid4(), "token", None)["changed_requirement"] is None
    interview.current_phase = "requirement_change"
    assert api.workspace(uuid4(), "token", None)["changed_requirement"] == "Updated"
    interview.status = "completed"
    assert api.workspace(uuid4(), "token", None)["changed_requirement"] is None
