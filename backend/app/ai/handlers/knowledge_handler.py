"""
Knowledge Handler module for EduMentor AI.
Handles conceptual knowledge, skill explanations, course info,
system operations, and learning path guidance using Gemini.
"""

import json
import re

from app.ai.client import generate_text
from app.ai.prompts.tutor import TUTOR_SYSTEM_PROMPT


def build_learning_path_instructions() -> str:
    """Hướng dẫn Gemini trả lời các câu hỏi về Learning Path và tạo lộ trình học tập."""
    return """
LEARNING PATH MODE

Người học đang hỏi về AI Learning Path Advisor, cách tạo lộ trình học tập và Roadmap Canvas của EduMentor.

Quy tắc bắt buộc:
1. Sử dụng các kết quả RAG có category = learning_path làm nguồn tham khảo.
2. HƯỚNG DẪN TẠO LỘ TRÌNH RÕ RÀNG THEO CÁC BƯỚC CỤ THỂ:
   Khi người học hỏi về cách tạo lộ trình, gợi ý lộ trình, hoặc muốn xây dựng kế hoạch học tập, hãy hướng dẫn chi tiết theo 5 bước rõ ràng:
   - **Bước 1: Truy cập trang Lộ trình:** Nhấp vào mục **Lộ trình** trên thanh Menu điều hướng (Navbar) ở phía trên màn hình, hoặc truy cập trực tiếp tại: [👉 Lộ trình học tập của tôi](http://localhost:5173/me/my-learning-path).
   - **Bước 2: Bắt đầu tạo mới:** Nhấp vào nút **"+ Tạo lộ trình mới với AI"** (hoặc chọn mục Khám phá lộ trình theo vị trí công việc).
   - **Bước 3: Cung cấp mục tiêu:** Nhập vị trí công việc mong muốn (ví dụ: Frontend Developer, Backend Golang, Data Scientist, AI Engineer...) hoặc các kỹ năng bạn muốn chinh phục.
   - **Bước 4: Trải nghiệm Roadmap Canvas trực quan:** AI sẽ tự động phân tích và tạo một đồ thị lộ trình thông minh gồm các kỹ năng tiên quyết và khóa học tương ứng. Bạn có thể trò chuyện với AI Advisor ngay trên màn hình để thêm/bớt kỹ năng theo ý muốn.
   - **Bước 5: Lưu và theo dõi tiến độ:** Nhấp **"Lưu lộ trình"** để lưu vào hồ sơ cá nhân và bắt đầu theo dõi tiến độ học tập hàng ngày.

3. ĐƯỜNG DẪN CHUẨN XÁC:
   - Link trang lộ trình cá nhân là: `http://localhost:5173/me/my-learning-path` (dùng format Markdown `[👉 Lộ trình học tập của tôi](http://localhost:5173/me/my-learning-path)`).
   - TUYỆT ĐỐI KHÔNG dùng link cũ `/ai-learning-path`.

4. GỢI Ý TIẾP THEO (SUGGESTIONS):
   Trong suggestions, luôn có ít nhất 1-2 gợi ý liên quan đến tạo lộ trình:
   {
     "label": "Tạo lộ trình AI",
     "prompt": "Hướng dẫn tôi các bước tạo lộ trình mới trên trang AI Lộ trình"
   }
   {
     "label": "Lộ trình Frontend",
     "prompt": "Gợi ý lộ trình trở thành Frontend Developer"
   }
"""


def build_system_operation_instructions() -> str:
    """Hướng dẫn Gemini xử lý các yêu cầu thao tác hệ thống từng bước."""
    return """
SYSTEM OPERATION - STEP BY STEP MODE

Người học đang yêu cầu hướng dẫn thực hiện thao tác trên EduMentor.

Quy tắc bắt buộc:
1. Dùng RAG_DATA làm nguồn chính.
2. Hướng dẫn theo thứ tự từng bước, ngắn gọn và dễ làm theo.
3. Nếu người học nói đã truy cập trang, không lặp lại đường dẫn như câu trả lời chính.
4. Chỉ nêu tên nút, trường nhập liệu nếu được tài liệu RAG_DATA xác nhận.
5. Không tự bịa form fields, nút bấm, thông báo thành công.
6. Không yêu cầu người học gửi mật khẩu hoặc thông tin đăng nhập.
"""


def build_system_operation_response(retrieval_context: dict, query_text: str = "") -> dict | None:
    """Trả lời trực tiếp yêu cầu lấy đường dẫn hợp lệ hoặc từ chối link không chắc chắn."""
    target_route = retrieval_context.get("target_route")

    # Fallback: phát hiện route trực tiếp từ query nếu target_route trong context bị thiếu
    if not target_route:
        candidate_text = query_text or retrieval_context.get("expanded_query") or ""
        if candidate_text:
            from app.ai.query_router.config import ROUTE_KEYWORDS
            from app.ai.query_router.normalizer import normalize_text
            normalized = normalize_text(candidate_text)
            for route, keywords in ROUTE_KEYWORDS.items():
                for kw in keywords:
                    if kw in normalized:
                        target_route = route
                        break
                if target_route:
                    break

    allowed_links = {
        "/login": ("Đăng nhập", "http://localhost:5173/login"),
        "/register": ("Đăng ký", "http://localhost:5173/register"),
        "/ai-learning-path": ("AI Lộ trình", "http://localhost:5173/me/my-learning-path"),
    }

    if target_route in allowed_links:
        title, url = allowed_links[target_route]
        other_suggestions = [
            {"label": name, "prompt": f"Cho tôi link {name}"}
            for r, (name, _) in allowed_links.items()
            if r != target_route
        ]
        return {
            "answer": f"Bạn có thể truy cập trang **{title}** của EduMentor tại đường dẫn sau:\n{url}",
            "suggestions": other_suggestions,
        }

    # Nếu hỏi direct_link của bất kỳ trang nào khác hoặc không có route cụ thể:
    # Tuyệt đối không gọi AI gen link, mà từ chối lịch sự và hướng dẫn qua Navbar
    return {
        "answer": (
            "Xin lỗi bạn, hiện tại mình không thể cung cấp đường dẫn trực tiếp cho trang này. "
            "Bạn vui lòng nhìn lên thanh menu điều hướng (Navbar) ở phía trên màn hình và bấm vào mục tương ứng để truy cập nhé!"
        ),
        "suggestions": [
            {"label": "Đăng ký", "prompt": "Cho tôi link đăng ký"},
            {"label": "Đăng nhập", "prompt": "Cho tôi link đăng nhập"},
            {"label": "AI Lộ trình", "prompt": "Hướng dẫn tôi tạo lộ trình trên trang AI Lộ trình"}
        ],
    }




def check_out_of_scope_subject(text: str) -> dict | None:
    """Kiểm tra câu hỏi thuộc chủ đề ngoài phạm vi đào tạo CNTT của EduMentor."""
    from app.ai.query_router.normalizer import normalize_text
    normalized = normalize_text(text)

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
                        f"Xin lỗi bạn, EduMentor là trợ lý học tập và phát triển kỹ năng chuyên sâu về "
                        f"**Lập trình, Khoa học máy tính và Công nghệ thông tin**.\n\n"
                        f"Hệ thống hiện tại chỉ hỗ trợ các câu hỏi liên quan đến kiến thức học tập, lập trình, công nghệ hoặc thông tin trên nền tảng EduMentor. "
                        f"Mình không thể hỗ trợ các chủ đề thuộc lĩnh vực **{category_name}** nằm ngoài phạm vi này được ạ.\n\n"
                        f"Nếu bạn cần hỗ trợ về lộ trình học hoặc các kỹ năng công nghệ như **Python, JavaScript, SQL, "
                        f"Cấu trúc dữ liệu, Machine Learning**... bạn cứ nhắn cho mình nhé!"
                    ),
                    "suggestions": [
                        {"label": "Học Python", "prompt": "Gợi ý lộ trình học Python cho người mới"},
                        {"label": "Học Web Frontend", "prompt": "Người mới nên học lập trình Web từ đâu?"},
                        {"label": "AI Lộ trình", "prompt": "Hướng dẫn tôi tạo lộ trình trên trang AI Lộ trình"},
                    ],
                }
    return None


class KnowledgeHandler:
    """
    Knowledge Handler answers educational and system questions using Gemini,
    incorporating relational context and documentation.
    """

    def handle(
        self,
        route_result: dict,
        retrieval_context: dict,
        conversation_history: str,
        custom_api_key: str | None = None,
    ) -> str | dict:
        """
        Xử lý câu hỏi kiến thức bằng Gemini hoặc trả lời trực tiếp cho direct link.
        Trả về chuỗi JSON raw từ LLM hoặc dict trực tiếp.
        """
        query_text = route_result.get("query") or ""

        # 1. Kiểm tra câu hỏi ngoài phạm vi hỗ trợ (chứng khoán, tài chính, nấu ăn, tử vi, showbiz...)
        out_of_scope = check_out_of_scope_subject(query_text)
        if out_of_scope is not None:
            return out_of_scope

        # 2. Kiểm tra direct link cho system_operation
        if route_result.get("intent") == "system_operation" and route_result.get("operation_type") == "direct_link":
            direct_resp = build_system_operation_response(
                retrieval_context,
                query_text=query_text,
            )
            if direct_resp is not None:
                return direct_resp

        context_json = json.dumps(
            retrieval_context,
            ensure_ascii=False,
            indent=2,
            default=str,
        )

        prompt = f"""
{TUTOR_SYSTEM_PROMPT}

==================================================
CONVERSATION HISTORY
==================================================

{conversation_history}

==================================================
QUERY ROUTER RESULT
==================================================

{json.dumps(route_result, ensure_ascii=False, indent=2)}

==================================================
RETRIEVED KNOWLEDGE
==================================================

{context_json}

==================================================
INSTRUCTIONS
==================================================

1. Trả lời câu hỏi mới nhất của người học.
2. Sử dụng lịch sử hội thoại để hiểu ngữ cảnh.
3. PHẠM VI HỖ TRỢ:
   - Chỉ hỗ trợ các câu hỏi liên quan đến HỌC TẬP, LẬP TRÌNH, KHÓA HỌC, KỸ NĂNG, VÀ HƯỚNG DẪN EDUMENTOR.
   - Nếu người học hỏi về người, đồ vật hoặc chủ đề ngoài phạm vi học tập, hãy từ chối một cách lịch sự, nhã nhặn.
4. NGUYÊN TẮC ĐƯỜNG DẪN (LINK URL):
   - CHỈ ĐƯỢC PHÉP trả về tối đa 3 link này:
     * Đăng nhập: http://localhost:5173/login
     * Đăng ký: http://localhost:5173/register
     * AI Lộ trình: http://localhost:5173/me/my-learning-path
   - TUYỆT ĐỐI KHÔNG BỊA LINK KHÁC (như link trang Ôn tập, Đánh giá, Khóa học của tôi,...).
   - Nếu người học hỏi về trang Ôn tập, Đánh giá hoặc các trang khác, hãy xin lỗi lịch sự vì không có link trực tiếp và hướng dẫn người học nhìn lên thanh Navbar phía trên để bấm vào mục tương ứng.
5. Nếu có SQL_DATA:
   - Sử dụng dữ liệu này khi trả lời câu hỏi về Course và Skill.
   - Không tự tạo Course hoặc Skill không tồn tại trong dữ liệu.
   - Nếu câu hỏi liên quan đến số lượng module, bài học, tuần học của khóa học, hãy kiểm tra kỹ trường 'modules' và 'description' trong dữ liệu Course để trả lời chính xác, TUYỆT ĐỐI không nói rằng hệ thống không lưu trữ hoặc phỏng đoán số lượng module khác khi dữ liệu đã có.
   - Nếu found = false, thông báo rằng hệ thống không tìm thấy dữ liệu phù hợp.
6. Nếu có RAG_DATA:
   - Ưu tiên nội dung tài liệu được truy xuất.
7. Nếu không có SQL_DATA và RAG_DATA:
   - Trả lời bằng kiến thức lập trình / khoa học máy tính tổng quát của Gemini.
8. Trả lời bằng cùng ngôn ngữ người học sử dụng.
9. Tuân thủ chính xác cấu trúc JSON trong SYSTEM PROMPT:
   {{"answer": "...", "suggestions": [{{"label": "...", "prompt": "..."}}]}}
"""

        intent = route_result.get("intent")
        operation_type = route_result.get("operation_type")

        if intent == "learning_path_request":
            prompt += build_learning_path_instructions()
        elif intent == "system_operation" and operation_type == "step_by_step":
            prompt += build_system_operation_instructions()

        ai_text = generate_text(prompt, api_key=custom_api_key)
        return ai_text


knowledge_handler = KnowledgeHandler()
