"""
Curriculum & Syllabus Handler for EduMentor AI Chatbot.
Handles:
Course Web Search (Curriculum): Verifies course existence in EduMentor DB first,
then enriches granular syllabus via Tavily Web Search.
"""

import json
import logging
from typing import Any

from sqlalchemy.orm import Session

from app.ai.client import generate_text
from app.services import sql_retrieval
from app.services.tavily_service import tavily_service

logger = logging.getLogger("curriculum_handler")


# =====================================================================
# SYSTEM PROMPT (EMBEDDED DIRECTLY IN HANDLER)
# =====================================================================

COURSE_CURRICULUM_SYSTEM_PROMPT = """BẠN LÀ CHUYÊN GIA TỔNG HỢP GIÁO TRÌNH VÀ CHI TIẾT KHÓA HỌC CỦA EDUMENTOR AI.

NHIỆM VỤ CỦA BẠN:
Cung cấp thông tin chi tiết đầy đủ, giáo trình, thời gian hoàn thành và nội dung chi tiết các module/tuần học của khóa học trong hệ thống EduMentor bằng cách kết hợp thông tin CSDL EduMentor và kết quả tìm kiếm chi tiết từ Web.

QUY TẮC BẮT BUỘC (STRICT CONSTRAINTS):
1. NGUỒN DỮ LIỆU — ĐỘ TIN CẬY:
   - **CSDL EduMentor** là nguồn CHÍNH THỨC. Nếu CSDL có dữ liệu (modules_summary, description, duration_schedule KHÔNG phải null/rỗng), BẮT BUỘC lấy từ đó.
   - **Tavily Web / Extract** là nguồn BỔ SUNG. Dùng để bổ sung chi tiết bài học, chủ đề trong từng module.
   - **Khi CSDL thiếu dữ liệu** (modules_summary = null, description = null hoặc rỗng):
     + Ghi rõ: "⚠️ CSDL EduMentor chưa có dữ liệu chi tiết về số module và mô tả khóa học này."
     + Nếu có kết quả Web/Extract: trình bày với ghi chú "📌 Thông tin dưới đây được tổng hợp từ trang web khóa học và có thể khác với nội dung thực tế."
     + TUYỆT ĐỐI KHÔNG bịa ra số lượng module, thời gian hoàn thành, hoặc nội dung bài giảng khi không có dữ liệu.
   - **Khi trường organization/instructor là "not found", "N/A"**: Ghi "Chưa cập nhật" thay vì hiển thị giá trị lỗi.

2. CẤU TRÚC PHẢN HỒI (BẮT BUỘC ĐẦY ĐỦ CÁC MỤC SAU):
   - **Tổng quan khóa học:**
     * Tên khóa học: ...
     * Đơn vị đào tạo / Giảng viên: ... (Nếu không có → "Chưa cập nhật")
     * Cấp độ & Đánh giá: ...
     * Thời gian hoàn thành dự kiến: (Lấy từ `duration_schedule` trong CSDL; nếu CSDL không có → ghi "CSDL chưa cập nhật", tham khảo web nếu có)
     * Số lượng module: (Lấy từ `modules_summary` hoặc đếm trong `description`; nếu CSDL không có → ghi "CSDL chưa cập nhật", tham khảo web nếu có)
   - **Chi tiết giáo trình / Cấu trúc các Module (Syllabus Breakdown):**
     * Module 1: Tên chủ đề & tóm tắt các bài học / thời lượng.
     * Module 2: ...
     * (Liệt kê đầy đủ từ CSDL description trước, bổ sung từ web. Nếu CSDL không có → dùng web với ghi chú nguồn).
   - **Kỹ năng đạt được & Mục tiêu đầu ra:** Học viên sẽ làm được gì sau khi học hết khóa học này.
   - **Link tham gia khóa học:** Dẫn link URL của khóa học từ CSDL (`url`).

3. ĐỊNH DẠNG JSON ĐẦU RA:
   Chỉ trả về DUY NHẤT một chuỗi JSON hợp lệ với cấu trúc sau, không kèm bất kỳ giải thích nào bên ngoài:
   {
     "answer": "Nội dung chi tiết khóa học định dạng Markdown chuẩn, rõ ràng, đẹp mắt...",
     "suggestions": [
       {"label": "...", "prompt": "..."},
       {"label": "...", "prompt": "..."},
       {"label": "...", "prompt": "..."}
     ]
   }
"""


# =====================================================================
# HANDLER
# =====================================================================

class CourseCurriculumAdvisor:
    """
    Business logic for retrieving course syllabus and curriculum:
    1. Verifies that the course exists in the EduMentor database.
    2. If found, checks DB metadata (e.g. `modules` summary).
    3. Calls Tavily Search to fetch granular weekly syllabus / lesson breakdown.
    4. Synthesizes a structured curriculum guide.
    """

    def handle(
        self,
        db: Session,
        course_name: str | None,
        user_query: str,
        organization: str | None = None,
        conversation_history: str = "",
        custom_api_key: str | None = None,
    ) -> str | dict[str, Any]:
        """
        Tìm và tổng hợp giáo trình khóa học.
        """
        # 1. BẮT BUỘC KIỂM TRA TRONG CSDL EDUMENTOR
        matched_course = None
        if course_name and str(course_name).strip():
            c = sql_retrieval.find_course(db, course_name.strip())
            if c:
                matched_course = sql_retrieval.course_to_dict(c) if hasattr(c, "course_id") else c
            if not matched_course:
                # Tìm kiếm tương đối qua SQL
                candidates = sql_retrieval.search_courses(db, course_name.strip(), limit=1)
                if candidates:
                    matched_course = candidates[0]

        # Fallback 1b: Quét qua conversation_history nếu chưa tìm thấy khóa học
        if not matched_course and conversation_history:
            import re
            bold_matches = re.findall(r"\*\*([^*]+)\*\*", conversation_history)
            for cand in reversed(bold_matches):
                cand_clean = cand.strip()
                if len(cand_clean) > 3 and not any(
                    kw in cand_clean.lower()
                    for kw in ["luu y", "chu y", "tong quan", "goi y", "de xuat", "module", "tuan", "rating", "danh gia", "thong tin"]
                ):
                    c = sql_retrieval.find_course(db, cand_clean)
                    if c:
                        matched_course = sql_retrieval.course_to_dict(c) if hasattr(c, "course_id") else c
                    if not matched_course:
                        cands = sql_retrieval.search_courses(db, cand_clean, limit=1)
                        if cands:
                            matched_course = cands[0]
                    if matched_course:
                        break

        # 2. NẾU KHÔNG TÌM THẤY TRONG CSDL EDUMENTOR:
        # Tuyệt đối KHÔNG gọi Tavily tìm khóa học bên ngoài!
        if not matched_course:
            return {
                "answer": (
                    f"Rất tiếc, hệ thống EduMentor hiện tại không tìm thấy khóa học nào có tên "
                    f"**\"{course_name or user_query}\"** trong cơ sở dữ liệu.\n\n"
                    "EduMentor chỉ hỗ trợ xem giáo trình và bài học chi tiết cho các khóa học đã được kiểm định "
                    "trong hệ thống. Bạn có thể:\n"
                    "1. Tra cứu các khóa học khác hiện có trên thanh tìm kiếm của EduMentor.\n"
                    "2. Sử dụng công cụ [AI Lộ trình](http://localhost:5173/ai-learning-path) để tạo một lộ trình "
                    "học tập cá nhân hóa phù hợp với mục tiêu của bạn."
                ),
                "suggestions": [
                    {"label": "Tạo lộ trình AI", "prompt": "Hướng dẫn tôi tạo lộ trình trên trang AI Lộ trình"},
                    {"label": "Tìm khóa học", "prompt": "Tìm các khóa học phổ biến trong hệ thống EduMentor"},
                ],
            }

        # 3. KHI TÌM THẤY TRONG CSDL EDUMENTOR:
        # Lấy thông tin sẵn có trong CSDL (bao gồm trường `modules` và `schedule`)
        course_title = matched_course.get("title", "")
        course_org = matched_course.get("organization") or organization or ""
        course_instructor = matched_course.get("instructor") or "N/A"
        course_modules = matched_course.get("modules") or "Theo cấu trúc bài học trong mô tả"
        course_schedule = matched_course.get("schedule") or "Tùy thuộc vào tốc độ người học"
        course_level = matched_course.get("level") or "N/A"
        course_rating = matched_course.get("rating") or "N/A"
        course_desc = matched_course.get("description") or ""
        course_url = matched_course.get("url") or ""

        db_course_data = {
            "title": course_title,
            "organization": course_org,
            "instructor": course_instructor,
            "level": course_level,
            "rating": course_rating,
            "modules_summary": course_modules,
            "duration_schedule": course_schedule,
            "description": course_desc[:3000],
            "url": course_url,
        }

        # 4. GỌI TAVILY ĐỂ LẤY CHI TIẾT GIÁO TRÌNH / BÀI HỌC CỤ THỂ TỪ WEB
        tavily_data = []
        tavily_extract_data = ""
        db_is_sparse = not course_desc.strip() and (
            not matched_course.get("modules")
        )

        if tavily_service.is_configured:
            # 4a. Nếu DB thiếu dữ liệu và có URL → ưu tiên Extract trực tiếp từ trang khóa học
            if db_is_sparse and course_url:
                extract_res = tavily_service.extract_course_content(course_url)
                if extract_res.get("success"):
                    tavily_extract_data = extract_res.get("content", "")
                    logger.info(
                        f"Tavily Extract success for '{course_title}': {len(tavily_extract_data)} chars"
                    )

            # 4b. Luôn gọi Search để lấy thêm nguồn bổ sung
            tavily_res = tavily_service.search_course_curriculum(
                course_title=course_title,
                organization=course_org if course_org != "N/A" else None,
                course_url=course_url,
                max_results=3,
            )
            if tavily_res.get("success"):
                tavily_data = tavily_res.get("results") or []

        # 5. Xác định trạng thái dữ liệu để hướng dẫn LLM
        if db_is_sparse:
            db_quality_note = (
                "⚠️ CẢNH BÁO: CSDL EduMentor THIẾU DỮ LIỆU cho khóa học này "
                "(modules = null, description = null/rỗng). "
                "KHÔNG ĐƯỢC bịa số module hay thời gian hoàn thành. "
                "Hãy ghi rõ 'CSDL EduMentor chưa có dữ liệu chi tiết' và "
                "trình bày thông tin từ Tavily Web/Extract với ghi chú nguồn tham khảo."
            )
        else:
            db_quality_note = (
                "✅ CSDL EduMentor CÓ DỮ LIỆU. Ưu tiên trình bày từ CSDL, "
                "bổ sung chi tiết từ Tavily Web nếu cần."
            )

        # 6. Xây dựng Prompt tổng hợp
        prompt_parts = [
            COURSE_CURRICULUM_SYSTEM_PROMPT,
            "\n==================================================",
            "DB DATA QUALITY STATUS",
            "==================================================",
            db_quality_note,
            "\n==================================================",
            "EDUMENTOR DATABASE DATA (VERIFIED OFFICIAL)",
            "==================================================",
            json.dumps(db_course_data, ensure_ascii=False, indent=2),
        ]

        if tavily_extract_data:
            prompt_parts.extend([
                "\n==================================================",
                "TAVILY EXTRACT — NỘI DUNG TRỰC TIẾP TỪ TRANG KHÓA HỌC",
                "==================================================",
                tavily_extract_data,
            ])

        prompt_parts.extend([
            "\n==================================================",
            "TAVILY WEB SEARCH RESULTS (SYLLABUS & LESSONS)",
            "==================================================",
            json.dumps(tavily_data, ensure_ascii=False, indent=2),
            "\n==================================================",
            "USER QUESTION",
            "==================================================",
            user_query,
            "\n==================================================",
            "CONVERSATION HISTORY",
            "==================================================",
            conversation_history,
            "\n==================================================",
            "INSTRUCTION",
            "==================================================",
        ])

        # Instruction phụ thuộc vào trạng thái dữ liệu
        if db_is_sparse:
            prompt_parts.append(
                f"1. Trình bày tổng quan khóa học: Tên ({course_title}), "
                f"Cấp độ ({course_level}), URL ({course_url}).\n"
                f"   - Đơn vị đào tạo/Giảng viên: ghi 'Chưa cập nhật trong CSDL' nếu giá trị là 'not found'/'N/A'.\n"
                f"   - Thời gian hoàn thành: CSDL ghi '{course_schedule}'. Nếu Tavily Extract/Web có thông tin chính xác hơn, trình bày với ghi chú nguồn.\n"
                f"   - Số module: CSDL KHÔNG CÓ dữ liệu (null). Nếu Tavily Extract/Web có, trình bày với ghi chú '📌 Theo thông tin từ trang web khóa học'.\n"
                f"2. Chi tiết giáo trình từng module: Lấy từ TAVILY EXTRACT (nếu có) hoặc TAVILY WEB. Ghi rõ nguồn.\n"
                f"3. Nêu rõ kỹ năng đầu ra.\n"
                f"4. Trả về đúng định dạng JSON có 'answer' (Markdown) và 'suggestions'."
            )
        else:
            prompt_parts.append(
                f"1. Trình bày tổng quan khóa học: Tên, Đơn vị đào tạo ({course_org}), "
                f"Giảng viên ({course_instructor}), Cấp độ ({course_level}), "
                f"Thời gian hoàn thành dự kiến ({course_schedule}), "
                f"Số lượng module ({course_modules}). Lấy dữ liệu từ CSDL.\n"
                f"2. Cung cấp chi tiết giáo trình/lộ trình từng module và bài học từ CSDL "
                f"(đặc biệt là mục description) và kết quả tìm kiếm web. "
                f"Liệt kê rõ ràng và chi tiết theo từng module (Module 1, Module 2, Module 3...).\n"
                f"3. Nêu rõ kỹ năng đầu ra đạt được sau khi học xong.\n"
                f"4. Trả về đúng định dạng JSON có 'answer' (Markdown) và 'suggestions'."
            )

        prompt = "\n".join(prompt_parts)
        return generate_text(prompt, api_key=custom_api_key)


course_curriculum_advisor = CourseCurriculumAdvisor()
curriculum_handler = course_curriculum_advisor
