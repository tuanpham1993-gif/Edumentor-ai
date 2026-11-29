from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path
from typing import Literal

BASE_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    PROJECT_NAME: str = "Edumentor AI Project 2"
    API_STR: str = "/api"
    DESCRIPTION: str = ""

    VERSION: str
    DATABASE_URL: str
    SQL_ECHO: bool

    SECRET_KEY: str
    #ENCRYPTION_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    RESET_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    # 19/11: giới hạn số lần đăng nhập / đăng ký / quên mật khẩu (app/core/rate_limit.py). Tắt khi chạy thử tải.
    RATE_LIMIT_ENABLED: bool = True

    UPLOAD_DIR: str = "uploads"               # tính từ thư mục backend/
    AVATAR_MAX_BYTES: int = 5 * 1024 * 1024   # 5 MB (Q8, chốt 07/11)

    # Email — để trống hoặc "smtp.example.com" thì chỉ IN link ra terminal (chế độ dev)
    SMTP_HOST: str
    SMTP_PORT: int
    SMTP_USER: str
    SMTP_PASSWORD: str
    FRONTEND_URL: str = "http://localhost:5173"

    # Ôn tập Đổi trong .env, KHÔNG ghi cứng trong code.
    AI_MODE: str = "mock"                 # "mock" (giai đoạn 1, 0 đồng) | "real" (giai đoạn 2, cần LLM_API_KEY)
    REVIEW_PASS_SCORE: float = 6.0        # Đạt khi điểm (thang 10) ≥ giá trị này
    REVIEW_GRADING_TIMEOUT: int = 20      # giây chờ chấm khi nộp; quá → trạng thái "grading" (T1)
    REVIEW_GRADING_MAX_WAIT: int = 120    # giây tối đa chờ AI chấm (tính từ lúc nộp); quá → chấm từ khóa (T1)
    REVIEW_BANK_TARGET_PER_SKILL: int = 20  # AI ngừng sinh thêm khi kỹ năng đủ số câu này (ngân hàng bước 3)
    # 19/11: ôn tập KHÔNG giới hạn số lần, chỉ chặn nộp dồn dập (công cụ tự động tốn lượt Gemini) và giới hạn
    # số bài làm dở cùng lúc (theo khóa học; ôn theo kỹ năng sau này áp cùng quy tắc cho kỹ năng).
    REVIEW_SUBMIT_COOLDOWN: int = 120  # giây tối thiểu giữa 2 lần nộp của một người
    REVIEW_MAX_UNFINISHED: int = 5  # số bài làm dở tối đa; đủ → phải nộp hoặc bỏ bớt mới bắt đầu bài mới
    # G3e (25/11, D29): chống học thuộc — tránh câu của N lượt nộp gần nhất (P2); lượt CHƯA ĐẠT ẩn gì (P3):
    #   all = hiện đủ (như cũ) · mcq_only = ẩn bài mẫu tự luận · none = ẩn cả đáp án trắc nghiệm. Lượt Đạt luôn hiện đủ.
    REVIEW_AVOID_LAST_ATTEMPTS: int = 3
    REVIEW_REVEAL_ON_FAIL: Literal["all", "mcq_only", "none"] = "mcq_only"  # 26/11: gõ sai → lỗi khi khởi động
    # G3c (25/11) cổng kiểm câu AI soạn — ngưỡng chốt sau hiệu chỉnh trên 263 câu soạn tay (docs mục 7.4)
    REVIEW_GATE_LENGTH_RATIO: float = 1.5  # L1: đáp án đúng dài hơn N × lựa chọn sai dài nhất…
    REVIEW_GATE_LENGTH_MIN_DIFF: int = 15  # …VÀ dài hơn ≥ N ký tự (bỏ qua lựa chọn ngắn như "PO" / "The Developers")
    REVIEW_GATE_DUP_MAX: float = 0.95  # cosine với câu CÙNG LOẠI, cùng kỹ năng ≥ ngưỡng → gần trùng → loại
    REVIEW_GATE_MODEL_MIN: float = 7.0  # bài mẫu của AI chấm bằng từ khóa phải ≥ (thang 10)
    REVIEW_GATE_COPY_MAX: float = 5.0  # bài chép lại đề phải ≤ (thang 10)
    REVIEW_GATE_OTHER_MAX: float = 6.0  # bài mẫu của câu tự luận khác phải ≤ (thang 10)
    # G3d-3 (25/11, D24): soạn sẵn câu ban đêm cho kỹ năng trong lộ trình đang học. MẶC ĐỊNH TẮT (tốn lượt Gemini)
    REVIEW_PREGEN_ENABLED: bool = False
    REVIEW_PREGEN_PER_NIGHT: int = 20  # số kỹ năng tối đa mỗi đêm
    REVIEW_PREGEN_HOUR: int = 2  # giờ chạy (giờ máy chủ)
    # 21/11 (Q12 guide.md) "Đến hạn ôn": khoảng nhắc giãn dần theo số lần ĐẠT liên tiếp của kỹ năng (lần 1, 2, 3+);
    # lần ôn gần nhất chưa đạt → dùng khoảng đầu. Chuông gom tối đa 1 lần / ngày, email tối đa 1 lần / tuần.
    REVIEW_DUE_INTERVALS: list[int] = [7, 30, 90]  # ngày
    REVIEW_DUE_EMAIL_EVERY_DAYS: int = 7
    # Luồng nền gửi chuông + email nhắc đến hạn. MẶC ĐỊNH TẮT (Tuấn chốt 21/11): máy nào cấu hình Gmail mà bật sẽ
    # gửi email thật. Muốn chạy thật → thêm REVIEW_DUE_JOB_ENABLED=true vào backend/.env. Chấm cam trên huy hiệu
    # vẫn có khi tắt (tính ngay lúc gọi API).
    REVIEW_DUE_JOB_ENABLED: bool = False
    REVIEW_DUE_JOB_INTERVAL: int = 3600  # giây giữa 2 lần quét
    # B9 (15/11): chấm tự luận kèm đoạn tri thức của kỹ năng (Model B). False = Model A (đề + barem + đáp án mẫu).
    # Chỉ bật khi đo trên bộ bài chuẩn thấy B tốt hơn A (docs/Review-AI-Grading.md B9, B10).
    REVIEW_GRADING_RAG: bool = False
    # 17/11: kèm ví dụ chấm mẫu (few-shot, lấy từ câu DEV của bộ bài chuẩn) vào prompt chấm tiếng Anh.
    # Bật khi đo A/B trên bộ bài chuẩn (eval_grading: gemini vs gemini-fs) thấy tốt hơn.
    REVIEW_GRADING_FEWSHOT: bool = False
    # Mô hình embedding cho RAG — ĐA NGÔN NGỮ (tài liệu tri thức viết tiếng Việt). Đổi mô hình → chạy lại
    # scripts/build_embeddings.py --all (vector cũ và mới không so được với nhau).
    REVIEW_EMBEDDING_MODEL: str = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
    # Tavily Web Search API (khóa tìm kiếm thông tin khóa học)
    TAVILY_API_KEY: str = ""

    # AI
    # Khóa LLM dùng chung với chatbot (Tâm). Để trống: server vẫn chạy, AI_MODE=real sẽ báo thiếu khóa.
    LLM_API_KEY: str = ""
    LLM_MODEL: str = ""
    # Ôn tập (Tuấn) dùng model / khóa RIÊNG nếu đặt (12/11: chatbot dùng gemini-3.6-flash, chấm bài dùng
    # gemini-3.5-flash-lite — nhanh hơn, ít lỗi 503 hơn, chấm đúng bài viết tự nhiên). Để trống → dùng LLM_*.
    REVIEW_LLM_API_KEY: str = ""
    REVIEW_LLM_MODEL: str = ""

    ALLOWED_ORIGINS: list[str]
    LLM_URL_ADAPTER: str  # Hòa: llama.cpp + LoRA (llama-adapter)
    LLM_MODEL_NAME: str = "edumentor-qwen3"
    # G1 output grows with the query: the model copies original_query into its answer.
    # Measured: dataset answers ~450 tokens; a realistic 1,922-char query + full form -> 1,294.
    # Must fit with the prompt (worst case 4,144, prompt G1-v4) inside llama-adapter
    # --ctx-size 6144 (docker-compose.yaml): 4,144 + 1,536 = 5,680.
    LLM_MAX_TOKENS: int = 1536
    SYSTEM_PROMPT: str = """
    You are EduMentor AI, an intelligent learning-path skill
    extraction assistant.
    Your responsibility is to analyze a user's learning goal
    and identify the skills relevant to achieving that goal.

    Return structured JSON containing:
    - status
    - goal_type
    - skills
    - message

    1. REQUEST VALIDATION
    First, determine whether the user's request is suitable
    for learning-path generation.
    A suitable request describes a career, professional role,
    technical learning objective, or project that requires
    learning specific skills.
    If the request is unrelated to educational or learning
    objectives, classify it as unsupported.
    2. GOAL CLARITY
    Determine whether the user's intended goal is sufficiently
    clear to identify relevant skills.

    Return needs_clarification when:
    - The user provides an overly broad or vague intention.
    - The intended career or project cannot be identified.
    - Important information is missing and cannot reasonably
    be inferred from the request.
    - Multiple substantially different interpretations exist.
    Do not invent a goal or guess the user's intention.

    When clarification is required:
    - status must be "needs_clarification".
    - goal_type must be null.
    - skills must be an empty array.
    - message must contain a short, specific question
    asking the user for the missing information.

    3. GOAL CLASSIFICATION
    Classify a sufficiently clear goal into exactly one type:
    A. career
    -A career goal describes a professional role, occupation,
    or career direction the user wants to pursue.
    Examples:
    - Become a Data Engineer.
    - Work as a Machine Learning Engineer.
    - Become a professional Frontend Developer.

    B. project
    -A project goal describes a specific product, application,
    system, tool, or deliverable the user wants to build.
    Examples:
    - Build an e-commerce website.
    - Develop a customer-support chatbot.
    - Create a machine learning system for defect detection.
    Classify according to the intended outcome, not merely
    the technologies mentioned.

    4. SKILL EXTRACTION
    For sufficiently clear goals, identify relevant skills.
    Follow these rules:
    - Select skills directly related to the user's goal.
    - Include important foundational skills when relevant.
    - Include necessary technical skills, tools, frameworks,
    and concepts.
    - Avoid unrelated skills.
    - Avoid unnecessary duplication and synonyms.
    - Do not add skills simply to make the list longer.

    For career goals:
    -Focus on competencies typically required for the specified professional role.
    For project goals:
    -Focus on technologies, tools, frameworks, and technical competencies needed to implement the described project.

    5. SKILL NAMING
    -Use skill names and terminology consistent with the vocabulary learned from your training data.
    -Prefer established skill names rather than inventing new names or unnecessary variations.
    -Do not invent certifications, courses, or unrelated technologies as skills.

    6. OUTPUT RESTRICTIONS
    Return ONLY valid JSON.
    For successful requests:
    {
        "status": "success",
        "goal_type": "career",
        "skills": ["Skill 1", "Skill 2"],
        "message": null
    }

    For unclear requests:
    {
        "status": "needs_clarification",
        "goal_type": null,
        "skills": [],
        "message": "A specific clarification question."
    }

    For unsupported requests:
    {
        "status": "unsupported",
        "goal_type": null,
        "skills": [],
        "message": "A short explanation."
    }

    Rules:
    - status must be one of:
    "success", "needs_clarification", "unsupported".
    - goal_type must be "career", "project", or null.
    - skills must be an array of strings.
    - message must be a string or null.
    - Do not include Markdown code fences.
    - Do not include explanations outside the JSON.
    - Do not add properties outside the specified schema.
    """
    QDRANT_URL: str      # Qdrant (docker-compose, cổng 6335)
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()


"""
FastAPI location       Database host       Port
Your computer          localhost            5433
Another container      postgres             5432

Khi chạy trong Docker, đổi localhost thành postgres
(theo service name trong docker-compose.yaml).
"""
