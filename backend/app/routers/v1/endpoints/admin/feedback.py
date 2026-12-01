
from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import Users
from app.schemas.feedback import FeedbackListResponse, FeedbackResponse, FeedbackUpdate
from app.services import feedback_service


router = APIRouter(
    prefix="/admin/feedback",
    tags=["Admin - Feedback"]
)


# ==========================================
# 3. ADMIN XEM DANH SÁCH & BỘ LỌC PHẢN HỒI
# ==========================================

@router.get(
    "",
    response_model=FeedbackListResponse
)
def get_all_feedback(
    target_type: Optional[str] = Query(None, description="Lọc theo đối tượng: course, skill, system, other"),
    feedback_type: Optional[str] = Query(None, description="Lọc theo loại phản hồi"),
    time_range: Optional[str] = Query(None, description="Lọc theo thời gian: today, 7days, 30days"),
    search: Optional[str] = Query(None, description="Từ khóa tìm kiếm nội dung, người gửi, khóa học, kỹ năng"),
    status: Optional[str] = Query(None, description="Trạng thái: pending, in_review, resolved, rejected"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_admin: Users = Depends(require_admin)
):
    return feedback_service.get_all_feedback(
        db=db,
        target_type=target_type,
        feedback_type=feedback_type,
        time_range=time_range,
        search=search,
        status=status,
        skip=skip,
        limit=limit,
    )


# ==========================================
# 4. ADMIN XEM CHI TIẾT PHẢN HỒI
# ==========================================

@router.get(
    "/{feedback_id}",
    response_model=FeedbackResponse
)
def get_feedback_by_id(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_admin: Users = Depends(require_admin)
):
    return feedback_service.get_feedback_by_id(
        db=db,
        feedback_id=feedback_id
    )


# ==========================================
# 5 + 6. ADMIN CẬP NHẬT TRẠNG THÁI VÀ TRẢ LỜI
# ==========================================

@router.patch(
    "/{feedback_id}",
    response_model=FeedbackResponse
)
def update_feedback(
    feedback_id: int,
    feedback_data: FeedbackUpdate,
    db: Session = Depends(get_db),
    current_admin: Users = Depends(require_admin)
):
    return feedback_service.update_feedback(
        db=db,
        feedback_id=feedback_id,
        feedback_data=feedback_data
    )


# ==========================================
# 7. ADMIN XÓA PHẢN HỒI
# ==========================================

@router.delete(
    "/{feedback_id}",
    response_model=FeedbackResponse
)
def delete_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_admin: Users = Depends(require_admin)
):
    return feedback_service.delete_feedback(
        db=db,
        feedback_id=feedback_id
    )


# ==========================================
# 8. ADMIN KHÔI PHỤC PHẢN HỒI
# ==========================================

@router.patch(
    "/{feedback_id}/restore",
    response_model=FeedbackResponse
)
def restore_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_admin: Users = Depends(require_admin)
):
    return feedback_service.restore_feedback(
        db=db,
        feedback_id=feedback_id
    )
