from uuid import UUID

from app.schemas.common import AssessmentPayload

RUBRIC = {
    "Python proficiency and code quality": 25,
    "Problem-solving and debugging": 20,
    "Technical reasoning and architecture": 15,
    "Adaptability": 15,
    "Communication": 15,
    "Responsible AI usage": 10,
}
MIN_COVERAGE_PERCENT = 70


def score_assessment(
    payload: AssessmentPayload,
    session_evidence: set[UUID],
    authoritative_evidence: set[UUID],
) -> tuple[float | None, int]:
    skills = {entry.skill: entry for entry in payload.skill_scores}
    if len(payload.skill_scores) != len(RUBRIC) or skills.keys() != RUBRIC.keys():
        raise ValueError("Assessment must include every rubric category exactly once")

    weighted_total = 0.0
    coverage = 0
    for skill, weight in RUBRIC.items():
        entry = skills[skill]
        cited = set(entry.evidence_ids)
        if entry.weight != weight:
            raise ValueError("Assessment weights must match the rubric")
        if not cited <= session_evidence:
            raise ValueError("Assessment referenced evidence outside the interview")
        if entry.score is not None:
            if not cited.intersection(authoritative_evidence):
                raise ValueError("A scored category must cite server-verified evidence")
            coverage += weight
            weighted_total += entry.score * weight

    overall = round(weighted_total / coverage, 2) if coverage >= MIN_COVERAGE_PERCENT else None
    return overall, coverage
