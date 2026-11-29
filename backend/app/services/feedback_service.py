
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.models.user import Users
from app.models.course import Courses
from app.models.skill import Skills
from app.schemas.feedback import FeedbackCreate, FeedbackUpdate


# ==========================================
# 1. USER GỬI PHẢN HỒI
# ==========================================

def create_feedback(
    db: Session,
    user_id: int,
    feedback_data: FeedbackCreate
):
    target_type = feedback_data.target_type

    # Nghiệp vụ 1: Course -> bắt buộc chọn khóa học
    if target_type == "course":
        if not feedback_data.course_id:
            raise HTTPException(status_code=400, detail="Vui lòng chọn khóa học cần phản hồi.")
        course_exists = db.query(Courses).filter(Courses.course_id == feedback_data.course_id).first()
        if not course_exists:
            raise HTTPException(status_code=404, detail="Khóa học đã chọn không tồn tại.")
        if feedback_data.skill_id is not None:
            raise HTTPException(status_code=400, detail="Phản hồi khóa học không được đính kèm skill_id.")

    # Nghiệp vụ 2: Skill -> bắt buộc chọn kỹ năng
    elif target_type == "skill":
        if not feedback_data.skill_id:
            raise HTTPException(status_code=400, detail="Vui lòng chọn kỹ năng cần phản hồi.")
        skill_exists = db.query(Skills).filter(Skills.skill_id == feedback_data.skill_id).first()
        if not skill_exists:
            raise HTTPException(status_code=404, detail="Kỹ năng đã chọn không tồn tại.")
        if feedback_data.course_id is not None:
            raise HTTPException(status_code=400, detail="Phản hồi kỹ năng không được đính kèm course_id.")

    # Nghiệp vụ 3: System -> không cần course_id hoặc skill_id
    elif target_type == "system":
        if feedback_data.course_id is not None or feedback_data.skill_id is not None:
            raise HTTPException(status_code=400, detail="Phản hồi hệ thống không đính kèm course_id hoặc skill_id.")

    # Nghiệp vụ 4: Other -> không cần course_id hoặc skill_id, bắt buộc nhập title
    elif target_type == "other":
        if feedback_data.course_id is not None or feedback_data.skill_id is not None:
            raise HTTPException(status_code=400, detail="Phản hồi khác không đính kèm course_id hoặc skill_id.")
        if not feedback_data.title or not feedback_data.title.strip():
            raise HTTPException(status_code=400, detail="Phản hồi mục Khác bắt buộc phải nhập tiêu đề.")

    new_feedback = Feedback(
        user_id=user_id,
        **feedback_data.model_dump()
    )

    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return new_feedback


# ==========================================
# 2. USER XEM PHẢN HỒI CỦA MÌNH
# ==========================================

def get_my_feedback(
    db: Session,
    user_id: int
):
    feedbacks = (
        db.query(Feedback)
        .filter(
            Feedback.user_id == user_id,
            Feedback.is_deleted == False
        )
        .order_by(Feedback.created_at.desc())
        .all()
    )

    return feedbacks


# ==========================================
# 3. ADMIN XEM DANH SÁCH & BỘ LỌC PHẢN HỒI
# ==========================================

def get_all_feedback(
    db: Session,
    target_type: Optional[str] = None,
    feedback_type: Optional[str] = None,
    time_range: Optional[str] = None,
    search: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
):
    base_query = db.query(Feedback).filter(Feedback.is_deleted == False)

    # Thống kê tổng quan (không phụ thuộc vào bộ lọc tìm kiếm để hiển thị các số liệu trên thẻ thống kê)
    all_active = base_query.all()
    total_count = len(all_active)
    course_count = sum(1 for f in all_active if f.target_type == "course")
    skill_count = sum(1 for f in all_active if f.target_type == "skill")
    system_count = sum(1 for f in all_active if f.target_type == "system")
    other_count = sum(1 for f in all_active if f.target_type == "other")

    filtered_query = base_query

    # 1. Lọc theo target_type (course, skill, system, other)
    if target_type and target_type != "all":
        filtered_query = filtered_query.filter(Feedback.target_type == target_type)

    # 2. Lọc theo feedback_type
    if feedback_type and feedback_type != "all" and feedback_type != "Mọi loại phản hồi":
        filtered_query = filtered_query.filter(Feedback.feedback_type == feedback_type)

    # 3. Lọc theo status
    if status and status != "all":
        filtered_query = filtered_query.filter(Feedback.status == status)

    # 4. Lọc theo thời gian (today, 7days, 30days)
    now = datetime.now(timezone.utc)
    if time_range == "today" or time_range == "Hôm nay":
        start_of_day = datetime(now.year, now.month, now.day, tzinfo=timezone.utc)
        filtered_query = filtered_query.filter(Feedback.created_at >= start_of_day)
    elif time_range == "7days" or time_range == "7 ngày qua":
        seven_days_ago = now - timedelta(days=7)
        filtered_query = filtered_query.filter(Feedback.created_at >= seven_days_ago)
    elif time_range == "30days" or time_range == "30 ngày qua":
        thirty_days_ago = now - timedelta(days=30)
        filtered_query = filtered_query.filter(Feedback.created_at >= thirty_days_ago)

    # 5. Lọc tìm kiếm theo từ khóa (nội dung, tiêu đề, loại, người gửi, email, tên khóa học, tên kỹ năng, ID)
    if search and search.strip():
        search_raw = search.strip()
        clean_id = search_raw.lstrip("#").strip()
        tokens = [t for t in search_raw.split() if t]

        # Dùng quan hệ ORM để outerjoin không bị nhân đôi bảng
        filtered_query = (
            filtered_query
            .outerjoin(Feedback.user)
            .outerjoin(Feedback.course)
            .outerjoin(Feedback.skill)
        )

        from sqlalchemy import cast, String

        token_filters = []
        for token in tokens:
            t = f"%{token}%"
            tok_lower = token.lower()
            token_or = [
                Feedback.content.ilike(t),
                Feedback.title.ilike(t),
                Feedback.feedback_type.ilike(t),
                Feedback.target_type.ilike(t),
                Users.full_name.ilike(t),
                Users.email.ilike(t),
                Courses.title.ilike(t),
                Skills.skill.ilike(t),
            ]
            # Nếu token là số (hoặc #số), tìm theo feedback_id
            tok_clean = token.lstrip("#").strip()
            if tok_clean.isdigit():
                token_or.append(cast(Feedback.feedback_id, String).ilike(f"%{tok_clean}%"))

            # Khớp từ khóa tiếng Việt cho loại đối tượng
            if tok_lower in ("khóa", "khoa", "học", "hoc", "course"):
                token_or.append(Feedback.target_type == "course")
            elif tok_lower in ("kỹ", "ky", "năng", "nang", "skill"):
                token_or.append(Feedback.target_type == "skill")
            elif tok_lower in ("hệ", "he", "thống", "thong", "system"):
                token_or.append(Feedback.target_type == "system")
            elif tok_lower in ("khác", "khac", "other"):
                token_or.append(Feedback.target_type == "other")

            token_filters.append(or_(*token_or))

        if token_filters:
            from sqlalchemy import and_
            filtered_query = filtered_query.filter(and_(*token_filters)).distinct()

    total_filtered = filtered_query.count()
    items = filtered_query.order_by(Feedback.created_at.desc()).offset(skip).limit(limit).all()

    return {
        "total": total_filtered,
        "items": items,
        "stats": {
            "total": total_count,
            "course_count": course_count,
            "skill_count": skill_count,
            "system_count": system_count,
            "other_count": other_count,
        }
    }


# ==========================================
# 4. ADMIN XEM CHI TIẾT PHẢN HỒI
# ==========================================

def get_feedback_by_id(
    db: Session,
    feedback_id: int
):
    feedback = (
        db.query(Feedback)
        .filter(
            Feedback.feedback_id == feedback_id,
            Feedback.is_deleted == False
        )
        .first()
    )

    if not feedback:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy phản hồi"
        )

    return feedback


# ==========================================
# 5 + 6. ADMIN CẬP NHẬT TRẠNG THÁI VÀ TRẢ LỜI
# ==========================================

def update_feedback(
    db: Session,
    feedback_id: int,
    feedback_data: FeedbackUpdate
):
    feedback = get_feedback_by_id(db, feedback_id)

    feedback.status = feedback_data.status

    if feedback_data.admin_response is not None:
        feedback.admin_response = feedback_data.admin_response
        feedback.responded_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(feedback)

    return feedback


# ==========================================
# 7. ADMIN XÓA PHẢN HỒI
# ==========================================

def delete_feedback(
    db: Session,
    feedback_id: int
):
    feedback = get_feedback_by_id(db, feedback_id)

    feedback.is_deleted = True
    feedback.deleted_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(feedback)

    return feedback


# ==========================================
# 8. ADMIN KHÔI PHỤC PHẢN HỒI
# ==========================================

def restore_feedback(
    db: Session,
    feedback_id: int
):
    feedback = (
        db.query(Feedback)
        .filter(
            Feedback.feedback_id == feedback_id,
            Feedback.is_deleted == True
        )
        .first()
    )

    if not feedback:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy phản hồi đã xóa"
        )

    feedback.is_deleted = False
    feedback.deleted_at = None

    db.commit()
    db.refresh(feedback)

    return feedback
