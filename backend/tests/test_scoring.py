from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.schemas.common import SkillScore
from app.services.scoring import RUBRIC, score_assessment


def test_weighted_scoring_and_coverage():
    evidence = uuid4()
    scores = [
        SkillScore(skill=skill, weight=weight, score=80 if index < 3 else None,
                   explanation="Evidence reviewed", evidence_ids=[evidence] if index < 3 else [])
        for index, (skill, weight) in enumerate(RUBRIC.items())
    ]
    payload = SimpleNamespace(skill_scores=scores)
    assert score_assessment(payload, {evidence}, {evidence}) == (None, 60)

    scores[3].score = 100
    scores[3].evidence_ids = [evidence]
    assert score_assessment(payload, {evidence}, {evidence}) == (84.0, 75)

    with pytest.raises(ValueError, match="server-verified"):
        score_assessment(payload, {evidence}, set())
    with pytest.raises(ValueError, match="outside the interview"):
        score_assessment(payload, set(), set())

    scores[-1] = scores[0]
    with pytest.raises(ValueError, match="exactly once"):
        score_assessment(payload, {evidence}, {evidence})
