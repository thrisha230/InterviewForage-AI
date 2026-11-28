from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    api_key: str = Field(min_length=1, max_length=500)


class CandidateInput(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr


class InterviewCreate(BaseModel):
    candidate: CandidateInput
    challenge_id: UUID | None = None
    question: str | None = Field(default=None, min_length=1, max_length=8000)

    @model_validator(mode="after")
    def validate_assignment(self):
        if (self.challenge_id is None) == (self.question is None):
            raise ValueError("Select a challenge or enter a custom question")
        if self.question is not None:
            self.question = self.question.strip()
            if not self.question:
                raise ValueError("Enter a custom question")
        return self


class InterviewJoin(BaseModel):
    token: str = Field(min_length=20, max_length=200)


class FileUpdate(BaseModel):
    content: str = Field(max_length=200_000)
    version: int = Field(ge=1)


class SubmissionFile(FileUpdate):
    id: UUID


class SubmissionRequest(BaseModel):
    files: list[SubmissionFile] = Field(default_factory=list, max_length=30)


class CodeReviewRequest(BaseModel):
    score: int = Field(ge=0, le=100, strict=True)
    feedback: str = Field(default="", max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


class EventRequest(BaseModel):
    event_type: str = Field(pattern="^(FILE_OPENED|CANDIDATE_ANSWER)$")
    event_data: dict = Field(default_factory=dict)


class SkillScore(BaseModel):
    skill: str
    score: float | None = Field(default=None, ge=0, le=100)
    weight: int
    explanation: str
    evidence_ids: list[UUID]


class ComparisonCriterion(BaseModel):
    requirement: str = Field(min_length=1, max_length=300)
    status: Literal["met", "partial", "missing", "unclear"]
    explanation: str = Field(min_length=1, max_length=700)


class CodeComparison(BaseModel):
    hint: str = Field(max_length=2000)
    expected_solution: str = Field(max_length=12000)
    missing_code: list[str] = Field(max_length=12)
    criteria: list[ComparisonCriterion] = Field(default_factory=list, max_length=12)


class AssessmentPayload(BaseModel):
    skill_scores: list[SkillScore]
    strengths: list[str]
    improvement_areas: list[str]
    technical_summary: str
    debugging_summary: str
    adaptability_summary: str
    communication_summary: str
    ai_usage_summary: str
    recommendation: str
    missing_evidence: list[str]
    limitations: list[str]

