import logging
import re
from typing import Optional, Literal
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.repositories.skill_repository import SkillRepository
from app.schemas.skill import (
    SkillCreate,
    SkillUpdate,
    SkillRequestResponse,
    SkillWithCoursesResponse,
)
from app.schemas.skill_relation import SkillRelationCreate, SkillRelationResponse, SkillRelationUpdate
from app.schemas.common import PaginatedResponse
from app.models.skill import Skills
from app.models.skill_relation import SkillRelation


logger = logging.getLogger(__name__)


def sync_skill_to_qdrant(skill) -> None:
    """Đẩy thay đổi của một kỹ năng Postgres sang Qdrant (gọi sau khi commit).

    Đang hoạt động: cập nhật vector kỹ năng + tên canonical trong payload của các alias.
    Bị tắt: xóa point kỹ năng, các alias của nó, và gỡ khỏi candidate_skill_ids của mọi vai trò.
    Import trong hàm để server vẫn chạy khi chưa cài sentence-transformers / chưa có Qdrant.
    """
    from app.services.ai_reference_service import AIReferenceService

    AIReferenceService(db=None).on_skill_changed(skill)


def remove_skill_from_qdrant(skill_id: int) -> None:
    """Gọi sau khi xóa vật lý một kỹ năng khỏi Postgres."""
    from app.services.ai_reference_service import AIReferenceService

    AIReferenceService(db=None).on_skill_deleted(skill_id)


def _safe_sync(action, *args) -> None:
    """Qdrant là phần phụ: lỗi đồng bộ chỉ ghi log, không làm hỏng thao tác Postgres đã commit."""
    try:
        action(*args)
    except Exception:  # noqa: BLE001
        logger.exception("Không đồng bộ được kỹ năng sang Qdrant: %s", args)


class SkillsService:
    def __init__(self, db: Session):
        self.db = db
        self.skill_repo = SkillRepository(db)

    def list_skills_admin(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        is_active: Optional[bool] = None,
    ) -> PaginatedResponse[SkillRequestResponse]:
        total, items = self.skill_repo.list_skills(
            page=page, page_size=page_size, search=search, is_active=is_active
        )
        return PaginatedResponse(
            items=[SkillRequestResponse.model_validate(s) for s in items],
            total=total,
            page=page,
            page_size=page_size,
        )

    def get_skill(self, skill_id: int) -> SkillRequestResponse:
        skill = self.skill_repo.get_by_id(skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Không tìm thấy kỹ năng với id {skill_id}",
            )
        return SkillRequestResponse.model_validate(skill)

    def create_skill(self, data: SkillCreate) -> SkillRequestResponse:
        existing = self.skill_repo.get_by_name(data.skill)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Kỹ năng '{data.skill}' đã tồn tại trong hệ thống.",
            )
        skill = self.skill_repo.create(data.skill)
        _safe_sync(sync_skill_to_qdrant, skill)
        return SkillRequestResponse.model_validate(skill)

    def update_skill(self, skill_id: int, data: SkillUpdate) -> SkillRequestResponse:
        skill = self.skill_repo.get_by_id(skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Không tìm thấy kỹ năng với id {skill_id}",
            )

        update_dict = data.model_dump(exclude_unset=True)

        if "skill" in update_dict and update_dict["skill"] is not None:
            existing = self.skill_repo.get_by_name(update_dict["skill"])
            if existing and existing.skill_id != skill_id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Tên kỹ năng '{update_dict['skill']}' đã được sử dụng.",
                )

        updated_skill = self.skill_repo.update(skill, update_dict)
        _safe_sync(sync_skill_to_qdrant, updated_skill)
        return SkillRequestResponse.model_validate(updated_skill)

    def delete_skill(self, skill_id: int) -> dict:
        skill = self.skill_repo.get_by_id(skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Không tìm thấy kỹ năng với id {skill_id}",
            )

        usages = self.skill_repo.count_usages(skill_id)

        # Nếu kỹ năng đã được gắn vào khóa học, lộ trình hoặc quan hệ kỹ năng
        if usages["total_usages"] > 0:
            # Vô hiệu hóa (soft delete) thay vì xóa vật lý gây lỗi Foreign Key
            self.skill_repo.soft_delete(skill)
            _safe_sync(sync_skill_to_qdrant, skill)
            return {
                "message": f"Kỹ năng '{skill.skill}' đang được sử dụng ({usages['course_skills']} khóa học, "
                           f"{usages['skill_relations']} quan hệ, {usages['learning_path_nodes']} lộ trình). "
                           "Đã vô hiệu hóa kỹ năng (is_active = False) thay vì xóa vật lý.",
                "action": "deactivated",
                "skill_id": skill_id,
            }

        # Nếu không vướng ràng buộc nào, xóa thật
        name = skill.skill
        self.skill_repo.delete_physical(skill)
        _safe_sync(remove_skill_from_qdrant, skill_id)
        return {
            "message": f"Đã xóa hoàn toàn kỹ năng '{name}' khỏi danh mục.",
            "action": "deleted",
            "skill_id": skill_id,
        }


# Giữ lại các hàm cũ cho các endpoint ngoài nếu có module khác import
def list_skills(db: Session, skip: int = 0, limit: int = 6, keyword: Optional[str] = None):
    repo = SkillRepository(db)
    page = (skip // limit) + 1 if limit > 0 else 1
    total, items = repo.list_skills(page=page, page_size=limit, search=keyword, is_active=True)
    return total, items

def get_skill(db: Session, skill_id: int):
    return SkillRepository(db).get_by_id(skill_id)

_DURATION_UNIT_HOURS = {
    "minute": 1.0 / 60.0,
    "minutes": 1.0 / 60.0,
    "min": 1.0 / 60.0,
    "mins": 1.0 / 60.0,
    "hour": 1.0,
    "hours": 1.0,
    "hr": 1.0,
    "hrs": 1.0,
    "day": 24.0,
    "days": 24.0,
    "week": 168.0,
    "weeks": 168.0,
    "wk": 168.0,
    "wks": 168.0,
    "month": 720.0,
    "months": 720.0,
    "mo": 720.0,
    "mos": 720.0,
    "year": 8760.0,
    "years": 8760.0,
}

_SCHEDULE_PATTERN = re.compile(
    r"(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?|wks?|months?|mos?|years?)\b",
    re.IGNORECASE,
)


def _has_schedule(schedule: Optional[str]) -> bool:
    if schedule is None:
        return False
    cleaned = schedule.strip().lower()
    return bool(cleaned) and cleaned not in {"none", "null", "n/a", "not found"}


def _parse_schedule_hours(schedule: Optional[str]) -> Optional[float]:
    if not _has_schedule(schedule):
        return None
    match = _SCHEDULE_PATTERN.search(schedule)
    if not match:
        return None
    value = float(match.group(1))
    unit = match.group(2).lower()
    return value * _DURATION_UNIT_HOURS[unit]


def _course_sort_key(course) -> tuple:
    has_rating = 1 if course.rating is not None else 0
    rating_val = float(course.rating) if course.rating is not None else 0.0
    has_reviews = 1 if course.num_reviews is not None else 0
    reviews_val = int(course.num_reviews) if course.num_reviews is not None else 0
    has_sched = 1 if _has_schedule(course.schedule) else 0
    sched_hours = _parse_schedule_hours(course.schedule)
    return (
        -has_rating,
        -rating_val,
        -has_reviews,
        -reviews_val,
        -has_sched,
        sched_hours if sched_hours is not None else float("inf"),
        course.course_id,
    )


def get_skill_with_courses(db: Session, skill_id: int):
    skill = SkillRepository(db).get_by_id(skill_id)
    if not skill:
        return None
    courses = sorted(skill.courses_info, key=_course_sort_key)
    return skill, len(courses), courses

def create_skill(db: Session, skill_name: str) -> Skills:
    return SkillRepository(db).create(skill_name)

def update_skill(db: Session, skill_id: int, skill_name: str) -> Skills:
    skill = SkillRepository(db).get_by_id(skill_id)
    if not skill:
        raise ValueError("Skill not found.")
    return SkillRepository(db).update(skill, {"skill": skill_name})

def delete_skill(db: Session, skill_id: int) -> Skills:
    skill = SkillRepository(db).get_by_id(skill_id)
    if not skill:
        raise ValueError("Skill not found.")
    return SkillRepository(db).soft_delete(skill)

# Skill relation helpers
RelationType = Literal["prerequisite", "related", "extension"]


def _relation_to_response(rel: SkillRelation) -> SkillRelationResponse:
    return SkillRelationResponse(
        from_skill_id=rel.from_skill_id,
        to_skill_id=rel.to_skill_id,
        relation_type=rel.relation_type,
        from_skill_name=rel.from_skill.skill if rel.from_skill else None,
        to_skill_name=rel.to_skill.skill if rel.to_skill else None,
    )


def create_skill_relation(db: Session, from_skill_id: int, to_skill_id: int, relation_type: RelationType) -> SkillRelationResponse:
    if from_skill_id == to_skill_id:
        raise ValueError("A skill cannot relate to itself.")
    for sid in (from_skill_id, to_skill_id):
        if db.get(Skills, sid) is None:
            raise LookupError(f"Skill {sid} not found.")
    if db.get(SkillRelation, (from_skill_id, to_skill_id)) is not None:
        raise ValueError("This skill relationship already exists.")
    # Chặn chiều ngược lại: A→B và B→A cùng lúc tạo vòng (tiên quyết) hoặc trùng lặp (liên quan)
    if db.get(SkillRelation, (to_skill_id, from_skill_id)) is not None:
        raise ValueError("A relationship between these two skills already exists in the opposite direction.")
    new_rel = SkillRelation(from_skill_id=from_skill_id, to_skill_id=to_skill_id, relation_type=relation_type)
    db.add(new_rel)
    db.commit()
    db.refresh(new_rel)
    return _relation_to_response(new_rel)


def get_skill_relations(db: Session, skill_id: int) -> list[SkillRelationResponse]:
    from sqlalchemy import select
    from sqlalchemy.orm import joinedload

    if db.get(Skills, skill_id) is None:
        raise ValueError("Skill not found.")
    rels = db.scalars(
        select(SkillRelation)
        .options(joinedload(SkillRelation.from_skill), joinedload(SkillRelation.to_skill))
        .where((SkillRelation.from_skill_id == skill_id) | (SkillRelation.to_skill_id == skill_id))
    ).unique().all()  # Skills có collection eager-load → bắt buộc unique()
    return [_relation_to_response(r) for r in rels]


def update_skill_relation(db: Session, from_skill_id: int, to_skill_id: int, relation_type: RelationType) -> SkillRelationResponse:
    rel = db.get(SkillRelation, (from_skill_id, to_skill_id))
    if not rel:
        raise ValueError("Skill relationship not found.")
    rel.relation_type = relation_type
    db.commit()
    db.refresh(rel)
    return _relation_to_response(rel)


def delete_skill_relation(db: Session, from_skill_id: int, to_skill_id: int) -> None:
    rel = db.get(SkillRelation, (from_skill_id, to_skill_id))
    if not rel:
        raise ValueError("Skill relationship not found.")
    db.delete(rel)
    db.commit()
