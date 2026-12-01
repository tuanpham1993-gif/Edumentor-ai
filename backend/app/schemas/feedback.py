
from typing import Literal, Optional
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


TargetType = Literal["course", "skill", "system", "other"]

FeedbackStatus = Literal["pending", "in_review", "resolved", "rejected"]


class UserSimple(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    full_name: str
    email: str


class CourseSimple(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    course_id: int
    title: str
    instructor: Optional[str] = None
    organization: Optional[str] = None
    url: Optional[str] = None


class SkillSimple(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    skill_id: int
    skill: str


class FeedbackBase(BaseModel):
    target_type: TargetType
    course_id: Optional[int] = None
    skill_id: Optional[int] = None
    feedback_type: Optional[str] = None
    title: Optional[str] = None
    content: str = Field(..., max_length=1000)
    image_url: Optional[str] = None


class FeedbackCreate(FeedbackBase):
    pass


class FeedbackResponse(FeedbackBase):
    model_config = ConfigDict(from_attributes=True)

    feedback_id: int
    user_id: int
    status: FeedbackStatus
    admin_response: Optional[str] = None
    responded_at: Optional[datetime] = None
    created_at: datetime

    user: Optional[UserSimple] = None
    course: Optional[CourseSimple] = None
    skill: Optional[SkillSimple] = None


class FeedbackStats(BaseModel):
    total: int
    course_count: int
    skill_count: int
    system_count: int
    other_count: int


class FeedbackListResponse(BaseModel):
    total: int
    items: list[FeedbackResponse]
    stats: FeedbackStats


class FeedbackUpdate(BaseModel):
    status: FeedbackStatus
    admin_response: Optional[str] = None
