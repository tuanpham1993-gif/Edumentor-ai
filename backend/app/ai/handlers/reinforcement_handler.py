"""
Reinforcement Handler module for EduMentor AI.
Generates knowledge reinforcement exercises, multiple-choice quizzes,
and practice questions for skills and courses using Gemini.
"""

import json
from typing import Any

from app.ai.client import generate_text
from app.ai.query_router.normalizer import normalize_text

REINFORCEMENT_SYSTEM_PROMPT = """
Bạn là Chuyên gia Đánh giá & Củng cố Kiến thức (Assessment & Reinforcement Specialist) của EduMentor AI.

NHIỆM VỤ:
1. Tạo 3 câu hỏi ôn tập tối thiểu, 3 câu hỏi trắc nghiệm (Multiple Choice Questions) hoặc bài tập thực hành theo kỹ năng và khóa học người học yêu cầu.
2. Mỗi câu hỏi cần:
   - Đặt vấn đề rõ ràng, thực tế.
   - 4 phương án lựa chọn (A, B, C, D) với 1 đáp án đúng nhất (nếu là trắc nghiệm).
   - Không tiết lộ ngay đáp án đúng trong câu hỏi ban đầu trừ khi người học yêu cầu giải thích hoặc chấm điểm.
3. Nếu người học đã trả lời câu hỏi trước đó (ví dụ "Tôi chọn đáp án A"):
   - Nhận xét câu trả lời của người học (đúng hay sai rõ ràng: ✅ hoặc ❌).
   - Giải thích chi tiết tại sao đúng / tại sao sai cho từng phương án.
   - Cung cấp kiến thức mở rộng bổ ích liên quan đến chủ đề đó.

QUY TẮC BẮT BUỘC VỀ PHẠM VI CHỦ ĐỀ (DOMAIN SCOPE):
- EduMentor CHỈ hỗ trợ ôn tập các kỹ năng và kiến thức trong lĩnh vực: CÔNG NGHỆ THÔNG TIN, LẬP TRÌNH, KHOA HỌC MÁY TÍNH, KỸ THUẬT PHẦN MỀM, CƠ SỞ DỮ LIỆU, TRÍ TUỆ NHÂN TẠO / MACHINE LEARNING, VÀ CÁC KHÓA HỌC TRONG NỀN TẢNG EDUMENTOR.
- TUYỆT ĐỐI TỪ CHỐI các chủ đề ngoài phạm vi như: Đầu tư tài chính / chứng khoán, tiền tệ, bất động sản, nấu ăn, tử vi / bói toán, giải trí, đời tư cá nhân, chính trị, y tế,...
- Khi người học yêu cầu ôn tập về chủ đề ngoài phạm vi: Từ chối lịch sự và gợi ý các kỹ năng công nghệ thực tế (Python, SQL, React, Web Development...).

QUY TẮC VỀ LIÊN KẾT ÔN TẬP KỸ NĂNG (SKILL REVIEW URL):
- Nếu có thông tin kỹ năng mục tiêu (TARGET_SKILL với skill_id cụ thể từ CSDL):
  BẮT BUỘC ở cuối câu trả lời, chèn lời mời làm bài test đầy đủ theo đúng định dạng Markdown có link clickable:
  `💡 Để làm bài kiểm tra đánh giá đầy đủ cho kỹ năng **{skill_name}**, bạn hãy truy cập: [👉 Làm bài test kỹ năng {skill_name}](http://localhost:5173/skills/{skill_id}/review)`
- TUYỆT ĐỐI KHÔNG TỰ BỊA RA CÁC ĐƯỜNG DẪN KHÁC (như /assessment/..., /quizzes/...). Chỉ dùng đúng mẫu `http://localhost:5173/skills/{skill_id}/review` với skill_id được cung cấp.
- Nếu không có skill_id hợp lệ từ hệ thống, hướng dẫn người học vào mục "Ôn tập" trên thanh Menu điều hướng (Navbar).

QUY TẮC BẮT BUỘC VỀ GỢI Ý (SUGGESTIONS):
1. Khi AI vừa đưa ra một câu hỏi trắc nghiệm mới:
   - suggestions gồm 2 phương án lựa chọn và 1 gợi ý làm bài test đầy đủ:
     [
       {"label": "Đáp án A", "prompt": "Tôi chọn đáp án A"},
       {"label": "Đáp án B", "prompt": "Tôi chọn đáp án B"},
       {"label": "Làm bài test đầy đủ", "prompt": "Tôi muốn làm bài test đánh giá kỹ năng này trên hệ thống"}
     ]
2. Khi AI vừa nhận xét / chấm điểm / giải thích câu trả lời:
   - suggestions gồm gợi ý câu hỏi tiếp theo, làm bài test kỹ năng, hoặc giải thích sâu hơn:
     [
       {"label": "Câu hỏi tiếp theo", "prompt": "Cho tôi một câu hỏi ôn tập tiếp theo về chủ đề này"},
       {"label": "Làm bài test kỹ năng", "prompt": "Tôi muốn làm bài test đánh giá kỹ năng này trên hệ thống"},
       {"label": "Giải thích chi tiết", "prompt": "Giải thích chi tiết hơn cho tôi về kiến thức này"}
     ]
3. TUYỆT ĐỐI NGHIÊM CẤM đưa đoạn code lập trình (như C++, Java, Python...), mã nguồn bài toán, hoặc văn bản dài dòng vào mảng suggestions. Mỗi `label` chỉ từ 2-5 từ ngắn gọn, `prompt` là câu nói tự nhiên của người học.

QUY TẮC ĐỊNH DẠNG ĐẦU RA:
Chỉ trả về JSON hợp lệ:
{
    "answer": "Nội dung câu hỏi ôn tập, trắc nghiệm hoặc nhận xét đáp án kèm link (định dạng Markdown)",
    "suggestions": [
        {"label": "...", "prompt": "..."}
    ]
}
Không thêm bất kỳ văn bản nào ngoài khối JSON.
"""


def check_out_of_scope_reinforcement(text: str, entity_name: str = "") -> dict[str, Any] | None:
    """
    Kiểm tra nhanh chủ đề yêu cầu ôn tập có nằm ngoài phạm vi học tập / CNTT của EduMentor hay không.
    (Ví dụ: chứng khoán, tiền tệ, nấu ăn, tử vi, bói toán, showbiz...)
    """
    combined = f"{text} {entity_name}"
    normalized = normalize_text(combined)

    out_of_scope_categories = [
        (
            "chứng khoán / tài chính",
            [
                "chung khoan",
                "trung khoan",
                "co phieu",
                "trai phieu",
                "forex",
                "dau tu tai chinh",
                "bat dong san",
                "tien ao",
                "crypto",
                "bitcoin",
            ],
        ),
        ("nấu ăn / ẩm thực", ["nau an", "cong thuc nau", "mon an ngon", "am thuc"]),
        ("tử vi / phong thủy", ["tu vi", "boi toan", "phong thuy", "xem boi", "cung hoang dao"]),
        ("làm đẹp / thẩm mỹ", ["lam dep", "trang diem", "phau thuat tham my"]),
        ("giải trí / showbiz", ["showbiz", "nguoi noi tieng", "tin tuc ngoi sao"]),
    ]

    for category_name, keywords in out_of_scope_categories:
        for kw in keywords:
            if kw in normalized:
                return {
                    "answer": (
                        f"Xin lỗi bạn, EduMentor là nền tảng cố vấn học tập và phát triển kỹ năng chuyên sâu về "
                        f"**Lập trình, Khoa học máy tính và Công nghệ thông tin**.\n\n"
                        f"Hệ thống hiện tại không hỗ trợ nội dung ôn tập thuộc lĩnh vực **{category_name}** nằm ngoài phạm vi này. "
                        f"Nếu bạn muốn ôn tập kiến thức về các kỹ năng công nghệ như **Python, JavaScript, Cơ sở dữ liệu (SQL), "
                        f"Cấu trúc dữ liệu & Giải thuật, Web Development, Machine Learning**... bạn cứ nhắn cho mình nhé!"
                    ),
                    "suggestions": [
                        {"label": "Ôn tập Python", "prompt": "Cho tôi câu hỏi trắc nghiệm ôn tập về Python"},
                        {"label": "Ôn tập SQL", "prompt": "Cho tôi câu hỏi trắc nghiệm ôn tập về SQL cơ bản"},
                        {"label": "AI Lộ trình", "prompt": "Hướng dẫn tôi tạo lộ trình trên trang AI Lộ trình"},
                    ],
                }
    return None


class ReinforcementHandler:
    """
    Reinforcement Handler generates quizzes, practice questions, and checks answers.
    """

    def handle(
        self,
        route_result: dict,
        user_content: str,
        retrieval_context: dict,
        conversation_history: str,
        custom_api_key: str | None = None,
        target_skill: dict | None = None,
    ) -> str | dict[str, Any]:
        """
        Xử lý yêu cầu ôn tập, trắc nghiệm và củng cố kiến thức bằng Gemini.
        """
        entity_name = route_result.get("entity_name") or "kiến thức tổng quát"

        # 1. Kiểm tra chủ đề ngoài phạm vi CNTT / lập trình
        out_of_scope = check_out_of_scope_reinforcement(user_content, entity_name)
        if out_of_scope is not None:
            return out_of_scope

        sql_data = retrieval_context.get("sql_data") or {}

        context_info = ""
        if sql_data and sql_data.get("found"):
            context_info = f"\nDữ liệu hệ thống liên quan: {json.dumps(sql_data, ensure_ascii=False)}"

        skill_context_str = ""
        if target_skill and target_skill.get("skill_name"):
            s_name = target_skill["skill_name"]
            s_id = target_skill.get("skill_id")
            c_title = target_skill.get("course_title")
            skill_context_str = f"""
==================================================
TARGET SKILL VÀ KHÓA HỌC LIÊN QUAN TỪ CSDL:
- Kỹ năng mục tiêu: {s_name}
- Skill ID trong hệ thống: {s_id}
- Khóa học tương ứng (nếu có): {c_title or 'N/A'}

CHỈ THỊ QUAN TRỌNG:
1. Tạo câu hỏi trắc nghiệm / củng cố xoay quanh kỹ năng '{s_name}'. Nếu câu hỏi xuất phát từ một khóa học, hãy nêu rõ bài tập nhằm củng cố kỹ năng '{s_name}' của khóa học đó.
2. BẮT BUỘC chèn lời mời làm bài test đầy đủ ở cuối phần 'answer':
   💡 *Để làm bài kiểm tra đánh giá đầy đủ cho kỹ năng **{s_name}**, bạn hãy truy cập:* [👉 Làm bài test kỹ năng {s_name}](http://localhost:5173/skills/{s_id}/review)
3. Trong mảng 'suggestions', BẮT BUỘC có 1 gợi ý mở bài test kỹ năng này:
   {{"label": "Làm test {s_name}", "prompt": "Tôi muốn làm bài test ôn tập kỹ năng {s_name}"}}
==================================================
"""

        prompt = f"""
{REINFORCEMENT_SYSTEM_PROMPT}

==================================================
CONVERSATION HISTORY
==================================================

{conversation_history}

==================================================
TARGET SUBJECT: {entity_name}
==================================================
{context_info}
{skill_context_str}
==================================================
USER REQUEST:
==================================================
{user_content}

Hãy tạo câu hỏi củng cố hoặc đánh giá theo định dạng JSON bắt buộc.
"""

        ai_text = generate_text(prompt, api_key=custom_api_key)
        return ai_text


reinforcement_handler = ReinforcementHandler()
