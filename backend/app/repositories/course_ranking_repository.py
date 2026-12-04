"""Queries for M4 course ranking (one learning-path node). Read-only."""
from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.course import Courses
from app.models.course_skill import CourseSkill
from app.models.learner_profile import LearnerProfile
from app.models.learning_path import LearningPath
from app.models.learning_path_graph import LearningPathGraph
from app.models.review_attempt import ReviewAttempt
from app.models.skill import Skills
from app.models.skill_relation import SkillRelation
from app.models.user_skill import UserSkill


class CourseRankingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_profile_with_owner(self, profile_id: int) -> Optional[tuple[LearnerProfile, int]]:
        """(learner profile, student_id of its learning path)."""
        row = self.db.execute(
            select(LearnerProfile, LearningPath.student_id)
            .join(LearningPath, LearningPath.record_id == LearnerProfile.path_id)
            .where(LearnerProfile.profile_id == profile_id)
        ).first()
        return (row[0], row[1]) if row else None

    def get_graph_targets(self, profile_id: int) -> list[dict]:
        targets = self.db.execute(
            select(LearningPathGraph.targets).where(LearningPathGraph.profile_id == profile_id)
        ).scalar_one_or_none()
        return targets or []

    def get_skill(self, skill_id: int) -> Optional[Skills]:
        return self.db.get(Skills, skill_id)

    def list_relations(self) -> list[tuple[int, int, str]]:
        return [tuple(row) for row in self.db.execute(
            select(SkillRelation.from_skill_id, SkillRelation.to_skill_id, SkillRelation.relation_type)
        ).all()]

    def list_user_skills(self, user_id: int) -> list[tuple[int, str, str]]:
        """(skill_id, status, source)."""
        return [tuple(row) for row in self.db.execute(
            select(UserSkill.skill_id, UserSkill.status, UserSkill.source).where(UserSkill.user_id == user_id)
        ).all()]

    def list_graded_attempts(self, user_id: int) -> list[tuple[Optional[int], Optional[int], float]]:
        """(skill_id, course_id, score on the 0-10 scale), newest first."""
        rows = self.db.execute(
            select(ReviewAttempt.skill_id, ReviewAttempt.course_id, ReviewAttempt.score)
            .where(ReviewAttempt.user_id == user_id,
                   ReviewAttempt.status == "graded",
                   ReviewAttempt.score.is_not(None))
            .order_by(ReviewAttempt.submitted_at.desc().nulls_last(), ReviewAttempt.attempt_id.desc())
        ).all()
        return [(skill_id, course_id, float(score)) for skill_id, course_id, score in rows]

    def list_course_levels_and_schedules(self) -> list[tuple[Optional[str], Optional[str]]]:
        """(level, schedule) of every course: used for the typical duration of each level."""
        return [tuple(row) for row in self.db.execute(select(Courses.level, Courses.schedule)).all()]

    def list_course_skill_ids(self, course_ids: set[int]) -> dict[int, set[int]]:
        if not course_ids:
            return {}
        skills_of_course: dict[int, set[int]] = {}
        for course_id, skill_id in self.db.execute(
            select(CourseSkill.course_id, CourseSkill.skill_id).where(CourseSkill.course_id.in_(course_ids))
        ).all():
            skills_of_course.setdefault(course_id, set()).add(skill_id)
        return skills_of_course
