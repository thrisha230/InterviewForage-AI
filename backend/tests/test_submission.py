from types import SimpleNamespace
from uuid import uuid4

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from app.api import submission_data
from app.schemas.common import CodeReviewRequest, InterviewCreate


def test_assignment_requires_one_question_source():
    candidate = {"name": "Demo Candidate", "email": "demo@example.com"}
    assert InterviewCreate(candidate=candidate, question="  Solve this. ").question == "Solve this."
    with pytest.raises(ValidationError):
        InterviewCreate(candidate=candidate, question="  ")
    with pytest.raises(ValidationError):
        InterviewCreate(candidate=candidate, challenge_id=uuid4(), question="Solve this.")


def test_submission_requires_completion():
    with pytest.raises(HTTPException) as error:
        submission_data(None, SimpleNamespace(status="active"))
    assert error.value.status_code == 409


@pytest.mark.parametrize("invalid_score", [-1, 101, 72.5, "70", True])
def test_code_review_score_requires_integer_between_zero_and_one_hundred(invalid_score):
    with pytest.raises(ValidationError):
        CodeReviewRequest(score=invalid_score)


def test_code_review_accepts_zero_score():
    assert CodeReviewRequest(score=0).score == 0
