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
Cung cấp thông tin chi tiết đầy đủ, giáo trình, thời gian hoàn thành, các module/chủ đề bài học và kỹ năng đầu ra của khóa học theo thông tin MỚI NHẤT từ Web Search và trang khóa học thực tế.

QUY TẮC BẮT BUỘC (STRICT CONSTRAINTS):
1. NGUỒN DỮ LIỆU & ĐỘ ƯU TIÊN (DATA SOURCE PRIORITY):
   - **ƯU TIÊN HÀNG ĐẦU (PRIMARY SOURCE): TAVILY EXTRACT & TAVILY WEB SEARCH**.
     Do các nền tảng MOOC (Coursera, edX...) thường xuyên cập nhật nội dung, giáo trình, số lượng module và thời lượng mới nhất, bạn PHẢI ƯU TIÊN lấy thông tin từ kết quả Web Search và nội dung trích xuất trực tiếp từ trang khóa học (Tavily Extract).
   - **CSDL EduMentor (SECONDARY / METADATA)**:
     Dùng để xác thực khóa học trong hệ thống, lấy liên kết URL gốc (`url`), cấp độ (`level`), và đối chiếu thông tin.
   - **Xử lý xung đột hoặc thiếu dữ liệu**:
     + Nếu thông tin trên Web khác CSDL (ví dụ: Web ghi 4 module hoặc thời lượng khác, trong khi CSDL ghi khác hoặc null): BẮT BUỘC tin tưởng và trình bày theo dữ liệu MỚI NHẤT TỪ WEB.
     + Nếu trường organization hoặc instructor trong CSDL là "not found", "Organization not found", hoặc "N/A": hãy tìm tên đơn vị/giảng viên từ kết quả Web, nếu không thấy thì ghi "Đang cập nhật" (TUYỆT ĐỐI KHÔNG hiển thị chuỗi 'Organization not found').
     + TUYỆT ĐỐI không tự bịa ra bài giảng hay số liệu nếu cả CSDL và Web đều không đề cập.

2. CẤU TRÚC PHẢN HỒI (BẮT BUỘC ĐẦY ĐỦ CÁC MỤC SAU):
   - **Tổng quan khóa học:**
     * Tên khóa học: ...
     * Đơn vị đào tạo / Giảng viên: ... (Lấy từ Web hoặc CSDL; nếu không có ghi "Đang cập nhật")
     * Cấp độ & Đánh giá: ...
     * Thời gian hoàn thành dự kiến: (Ưu tiên theo thông tin mới nhất từ Web, nếu không có mới dùng CSDL)
     * Số lượng module / tuần học: (Ưu tiên theo thông tin mới nhất từ Web/Extract)
   - **Chi tiết giáo trình / Cấu trúc các Module (Syllabus Breakdown):**
     * Trình bày chi tiết từng Module (Module 1, Module 2, Module 3,...) với tên chủ đề, nội dung bài học chính và kiến thức trọng tâm dựa trên thông tin thực tế từ trang khóa học và Web.
   - **Kỹ năng đạt được & Mục tiêu đầu ra:** Học viên sẽ làm được gì sau khi hoàn thành khóa học này.
   - **Link tham gia khóa học:**
     * BẮT BUỘC tạo đường link Markdown có thể bấm được với cú pháp: `[👉 Nhấp vào đây để xem khóa học trên nền tảng gốc]({url})` hoặc `[👉 Xem chi tiết khóa học tại {url}]({url})`. Đảm bảo URL đầy đủ và hợp lệ.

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
                    "2. Sử dụng công cụ [AI Lộ trình](http://localhost:5173/me/my-learning-path) để tạo một lộ trình "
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

        # 4. GỌI TAVILY ĐỂ LẤY THÔNG TIN MỚI NHẤT TRỰC TIẾP TỪ TRANG KHÓA HỌC VÀ WEB
        # (Ưu tiên thông tin thực tế từ Web vì CSDL có thể chứa dữ liệu cũ)
        tavily_data = []
        tavily_extract_data = ""

        if tavily_service.is_configured:
            # 4a. Luôn trích xuất trực tiếp từ URL trang khóa học nếu có
            if course_url:
                extract_res = tavily_service.extract_course_content(course_url)
                if extract_res.get("success"):
                    tavily_extract_data = extract_res.get("content", "")
                    logger.info(
                        f"Tavily Extract success for '{course_title}': {len(tavily_extract_data)} chars"
                    )

            # 4b. Luôn tìm kiếm giáo trình/syllabus trên Web để có thông tin đa chiều
            tavily_res = tavily_service.search_course_curriculum(
                course_title=course_title,
                organization=course_org if course_org != "N/A" else None,
                course_url=course_url,
                max_results=3,
            )
            if tavily_res.get("success"):
                tavily_data = tavily_res.get("results") or []

        # 5. Xây dựng Prompt tổng hợp (ƯU TIÊN WEB VÀ EXTRACT)
        prompt_parts = [
            COURSE_CURRICULUM_SYSTEM_PROMPT,
            "\n==================================================",
            "EDUMENTOR DATABASE DATA (METADATA & URL REFERENCE)",
            "==================================================",
            json.dumps(db_course_data, ensure_ascii=False, indent=2),
        ]

        if tavily_extract_data:
            prompt_parts.extend([
                "\n==================================================",
                "TAVILY EXTRACT — NỘI DUNG MỚI NHẤT TRỰC TIẾP TỪ TRANG KHÓA HỌC (ƯU TIÊN SỐ 1)",
                "==================================================",
                tavily_extract_data,
            ])

        if tavily_data:
            prompt_parts.extend([
                "\n==================================================",
                "TAVILY WEB SEARCH RESULTS (SYLLABUS & LESSONS BỔ SUNG)",
                "==================================================",
                json.dumps(tavily_data, ensure_ascii=False, indent=2),
            ])

        prompt_parts.extend([
            "\n==================================================",
            "USER QUESTION",
            "==================================================",
            user_query,
            "\n==================================================",
            "CONVERSATION HISTORY",
            "==================================================",
            conversation_history,
            "\n==================================================",
            "INSTRUCTION (HƯỚNG DẪN BẮT BUỘC)",
            "==================================================",
            f"1. Tổng quan khóa học:\n"
            f"   - Tên: {course_title}\n"
            f"   - Đơn vị đào tạo / Giảng viên: Tìm từ kết quả Web/Extract. Nếu CSDL ghi '{course_org}'/'{course_instructor}' mà là 'not found' hoặc 'N/A', hãy tìm tên thực tế trên Web hoặc ghi 'Đang cập nhật'.\n"
            f"   - Số lượng module / bài học và Thời lượng: ƯU TIÊN SỐ 1 theo thông tin trên Web/Extract (vì phản ánh đúng giáo trình mới nhất trên nền tảng MOOC). KHÔNG ép theo dữ liệu CSDL nếu Web có thông tin chi tiết hơn.\n"
            f"2. Chi tiết giáo trình từng module: Liệt kê rõ ràng và chi tiết theo từng Module (Module 1, Module 2, Module 3,...) dựa trên nội dung trích xuất từ trang khóa học và Web Search.\n"
            f"3. Kỹ năng đạt được sau khóa học.\n"
            f"4. Link tham gia khóa học: BẮT BUỘC chèn đường link Markdown có thể bấm được: `[👉 Nhấp vào đây để xem khóa học trên nền tảng gốc]({course_url})`. Đảm bảo cú pháp Markdown chuẩn `[Tên hiển thị](URL)` để giao diện người dùng hiển thị thành liên kết nhấp được.\n"
            f"5. Trả về đúng định dạng JSON có 'answer' (Markdown) và 'suggestions'.",
        ])

        prompt = "\n".join(prompt_parts)
        return generate_text(prompt, api_key=custom_api_key)


course_curriculum_advisor = CourseCurriculumAdvisor()
curriculum_handler = course_curriculum_advisor
