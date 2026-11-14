from __future__ import annotations

from pydantic import BaseModel, Field


class LoginIn(BaseModel):
    code: str = Field(min_length=3, max_length=20)


class DiagnosticAnswer(BaseModel):
    id: str
    answer: str = Field(default="", max_length=30)


class DiagnosticIn(BaseModel):
    answers: list[DiagnosticAnswer]


class Mark(BaseModel):
    i: int
    label: str = Field(max_length=20)


class AttemptIn(BaseModel):
    instance_id: str
    step: str = Field(max_length=30)
    answer: str = Field(default="", max_length=30)
    marks: list[Mark] | None = None
    time_ms: int | None = Field(default=None, ge=0, le=3_600_000)
    client_ts: str | None = None


class AttemptBatchIn(BaseModel):
    attempts: list[AttemptIn] = Field(max_length=200)


class EffortIn(BaseModel):
    rating: int = Field(ge=1, le=9)


class SelfExplanationIn(BaseModel):
    segment_id: str = Field(max_length=40)
    choice: int | None = Field(default=None, ge=0, le=10)
    text: str | None = Field(default=None, max_length=280)


class TestAnswer(BaseModel):
    id: str = Field(max_length=10)
    text: str = Field(default="", max_length=2000)


class TestIn(BaseModel):
    answers: list[TestAnswer] = Field(max_length=10)
    duration_ms: int | None = Field(default=None, ge=0)
