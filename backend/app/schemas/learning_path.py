from datetime import datetime
from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_validator
from typing import Literal

from pydantic import BaseModel, ConfigDict

RelationType = Literal["prerequisite", "related", "extension"]


class SkillSummary(BaseModel):
    skill_id: int
    skill: str
    model_config = ConfigDict(from_attributes=True)


# **************************************************


######################################################
class LearningPathNodeBase(BaseModel):
    skill_id: int
    node_role: str | None = None
    is_target: bool
    added_by: Literal["system", "user"]
    is_required: bool
    display_order: int


class LearningPathNodeCreate(LearningPathNodeBase):
    pass


class LearningPathNodeResponse(LearningPathNodeBase):
    path_id: int
    skill: SkillSummary
    model_config = ConfigDict(from_attributes=True)


class LearningPathNodeInsert(BaseModel):
    skill_id: int
    insert_before_skill_id: int

    relation_to_current: RelationType | None = None
    relation_to_next: RelationType | None = None

    node_role: RelationType | None = None
    is_target: bool = False
    is_required: bool = False


class LearningPathNodeUpdate(BaseModel):
    node_role: RelationType | None = None
    passed_test: bool | None = None


######################################################
class LearningPathEdgeBase(BaseModel):
    from_skill_id: int
    to_skill_id: int
    relation_type: Literal["prerequisite", "related", "extension"]


class LearningPathEdgeCreate(LearningPathEdgeBase):
    pass


class LearningPathEdgeUpdate(LearningPathEdgeBase):
    pass


class LearningPathEdgeRemove(BaseModel):
    from_skill_id: int
    to_skill_id: int


class LearningPathEdgeResponse(LearningPathEdgeBase):
    path_id: int
    from_skill: SkillSummary
    to_skill: SkillSummary
    model_config = ConfigDict(from_attributes=True)


######################################################
class LearningPathBase(BaseModel):
    student_id: int
    original_query: str
    goal_type: Literal["career", "project"]
    status: Literal["completed", "ongoing", "abandoned"]


class LearningPathCreate(BaseModel):
    original_query: str
    goal_type: Literal["career", "project"]
    nodes: list[LearningPathNodeCreate]
    edges: list[LearningPathEdgeCreate]

class LearningPathGraphResponse(BaseModel):
    graph_id: int
    path_id: int
    profile_id: int

    role_id: int | None = None
    role_name: str | None = None
    targets: list[dict] = []
    node_states: dict[str, str] = {}
    layer: dict = {}
    node_time_requirements: dict[str, float | None] = {}
    total_hours_requirement: float | None = None

    retrieval_status: str
    warnings: list
    generator_version: str

    model_config = ConfigDict(from_attributes=True)


class AuthorSummary(BaseModel):
    user_id: int
    full_name: str
    avatar_url: str | None = None
    role: str = "student"
    model_config = ConfigDict(from_attributes=True)


class LearningPathResponse(LearningPathBase):
    record_id: int
    is_shared: bool = False
    share_code: str | None = None
    shared_at: datetime | None = None
    clone_count: int = 0
    cloned_from_id: int | None = None
    nodes: list[LearningPathNodeResponse]
    edges: list[LearningPathEdgeResponse]
    # True when the path was made by AI v2 and has a learner profile (GET /learning-paths/{id}/profile)
    has_profile: bool = Field(default=False, validation_alias=AliasChoices("learner_profile", "has_profile"))
    generated_graph: LearningPathGraphResponse | None = None
    model_config = ConfigDict(from_attributes=True)

    @field_validator("has_profile", mode="before")
    @classmethod
    def _profile_exists(cls, value) -> bool:
        return value is not None and value is not False

class LearningPathShareResponse(BaseModel):
    record_id: int
    is_shared: bool
    share_code: str | None = None
    share_url: str | None = None
    shared_at: datetime | None = None
    clone_count: int = 0


class SharedLearningPathDetailResponse(BaseModel):
    record_id: int
    original_query: str
    goal_type: str
    status: str
    share_code: str
    shared_at: datetime | None = None
    clone_count: int = 0
    is_owner: bool = False
    author: AuthorSummary | None = None
    nodes: list[LearningPathNodeResponse]
    edges: list[LearningPathEdgeResponse]
    model_config = ConfigDict(from_attributes=True)


class CloneLearningPathResponse(BaseModel):
    new_record_id: int
    message: str
    learning_path: LearningPathResponse


class LearningPathListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    current_total: int
    data: list[LearningPathResponse]


"""
sample output
{
  "record_id": 1,
  "student_id": 1,
  "original_query": "I want to become a backend developer using Python.",
  "goal_type": "career",
  "status": "completed",
  "nodes": [
    {
      "path_id": 1,
      "skill_id": 26,
      "node_role": "prerequisite",
      "is_target": false,
      "added_by": "system",
      "is_required": true,
      "display_order": 2000,
      "skill": {
        "skill_id": 26,
        "skill": "Computer Programming"
      }
    }
  ],
  "edges": []
}

"""
