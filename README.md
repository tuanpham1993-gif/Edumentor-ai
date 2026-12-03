# EduMentor AI

Nền tảng cố vấn học tập cá nhân hóa: tạo lộ trình học theo mục tiêu bằng AI, gợi ý khóa học MOOC bên ngoài theo từng kỹ năng, hỗ trợ giải đáp với AI Tutor và ghi nhận kỹ năng thông qua bài ôn tập.

> **Giao diện tham chiếu:** bản demo React 33 màn `EduMentor AI Demo.html` (bản build một file; mã nguồn React gốc chưa có trong repo). Frontend được dựng lại theo bản demo này — xem `docs/decisions.md` D-FE-02.
> Các hình trong `docs/wireframes/` và prototype `docs/EduMentor-UI-design/` **không còn dùng** làm tham chiếu giao diện.

## Tính năng chính

| Nhóm | Mô tả |
|---|---|
| Tài khoản & hồ sơ | Đăng ký, đăng nhập, hồ sơ và danh sách kỹ năng cá nhân. |
| Danh mục khóa học | Tìm kiếm, lọc theo kỹ năng/cấp độ, sắp xếp theo đánh giá. Khóa học dẫn tới nền tảng MOOC bên ngoài. |
| Theo dõi khóa học | Bốn trạng thái: `bookmarked`, `ongoing`, `completed`, `abandoned`. |
| AI Consultant | Trò chuyện về mục tiêu để nhận lộ trình học dạng đồ thị kỹ năng (node + cạnh). |
| Gợi ý theo node | Chọn một kỹ năng trong lộ trình để xem khóa học phù hợp. |
| AI Tutor | Giải thích kiến thức, ví dụ mã, phân tích lỗi, tạo 3 câu trắc nghiệm củng cố. |
| Ôn tập | Bài 12 câu trắc nghiệm, 3 câu tự luận theo kỹ năng; hoàn thành sẽ đánh dấu khóa học `completed` và cập nhật kỹ năng. |
| Quản trị | Quản lý khóa học, kỹ năng, quan hệ kỹ năng, mẫu lộ trình cơ sở và dữ liệu lịch sử. |

## Nguyên tắc thiết kế

- EduMentor **không lưu nội dung khóa học** và không đăng ký thay người dùng trên nền tảng ngoài.
- Chỉ theo dõi tiến trình ở mức cơ bản (không theo dõi bài học hay video).
- `completed` chỉ có được khi làm đạt bài ôn tập của khóa học, không phải khi mở liên kết ngoài.
- Xóa lộ trình = chuyển sang `abandoned`, giữ lịch sử phục vụ phân tích.
- Mô hình AI chỉ diễn giải mục tiêu; backend ánh xạ kỹ năng, mở rộng tiên quyết, tham khảo lộ trình lịch sử (Collaborative Filtering) và lưu kết quả.
- Lộ trình AI đề xuất chỉ được lưu sau khi người dùng xác nhận.

## Luồng tạo lộ trình

```
Mục tiêu người dùng
   → AI diễn giải mục tiêu và kỹ năng đích
   → Tìm mẫu lộ trình cơ sở (nếu có)
   → Ánh xạ vào danh mục kỹ năng (xác thực đầu ra AI)
   → Mở rộng quan hệ tiên quyết từ đồ thị kỹ năng
   → Tham khảo lộ trình lịch sử tương tự
   → Lộ trình đề xuất → người dùng xem xét → lưu
```

## Tổng quan API

Tất cả endpoint bắt đầu bằng `/api/`. Chi tiết xem [`docs/api-endpoints.md`](docs/api-endpoints.md).

| Nhóm | Tiền tố |
|---|---|
| Xác thực, hồ sơ | `/api/auth/*`, `/api/me`, `/api/me/avatar`, `/api/me/change-password`, `/api/me/skills`, `/api/me/summary` |
| Danh mục khóa học | `/api/courses*` |
| Lưu & theo dõi khóa học | `/api/me/bookmarks*`, `/api/me/courses*`, `/api/courses/{id}/join` |
| Lộ trình học tập | `/api/chat/learning-path`, `/api/learning-paths*`, `/api/me/learning-paths` |
| Node & cạnh lộ trình | `/api/learning-paths/{path_id}/nodes*`, `.../edges*` |
| Gợi ý khóa học theo node | `/api/learning-paths/{path_id}/nodes/{skill_id}/courses` |
| AI Tutor | `/api/chat/sessions*` |
| Ôn tập | `/api/courses/{course_id}/review*`, `/api/review-attempts*`, `/api/me/review-history*` |
| Quản trị | `/api/admin/*` |

**Chưa có endpoint:** giao diện đã có trong bản demo nhưng `docs/api-endpoints.md` chưa định nghĩa API cho: lưu bài ôn tập làm dở, phản hồi (gửi, xem liên hệ khóa học, quản trị phản hồi), quản trị xem lộ trình người dùng, AI tư vấn khóa học trong bong bóng chat. Nhóm cần bổ sung — theo dõi tại `docs/decisions.md` ND-55. Trong lúc chờ, các màn hình này hiển thị trạng thái "chưa khả dụng" (D-FE-08).

## Cấu trúc thư mục

```
edumentor-ai/
├── README.md
├── CLAUDE.md                # Chỉ thị cho Claude Code
├── SETUP.md                 # Cài đặt và chạy dự án
├── docker-compose.yml
├── .env.example
├── docs/                    # Đặc tả API, CSDL, quyết định, cấu trúc, quy ước, báo cáo đồng bộ giao diện
├── backend/                 # FastAPI: router → service → repository → model
└── frontend/                # React + Vite, cấu trúc theo bản demo
```

Cây thư mục chi tiết của backend và frontend, ánh xạ endpoint → file và bảng **route → trang → endpoint**: [`docs/structure.md`](docs/structure.md). Quy ước giao diện (CSS Modules, design token, animation, reduced-motion, gọi API): [`docs/conventions.md`](docs/conventions.md) §4.

## Công nghệ (giả định)

- **Backend:** Python, FastAPI, SQLAlchemy, Alembic (backend tự chạy migration khi khởi động — `app/core/migrations.py`)
- **CSDL:** PostgreSQL
- **Frontend:** React 18, Vite 6.4.5, react-router-dom 6, CSS Modules, Axios (D-FE-09)
- **AI:** mô hình ngôn ngữ lớn qua API

## Bắt đầu nhanh

```bash
git clone <repo-url> edumentor-ai && cd edumentor-ai
cp .env.example .env        # rồi điền giá trị thật (khóa AI, SMTP, SECRET_KEY…) — xem SETUP.md
```

> `.env` phải có `ALLOWED_ORIGINS` (bắt buộc), vd `ALLOWED_ORIGINS=["http://localhost:5173","http://localhost:8088"]`.

**Cách 1 — chạy toàn bộ bằng Docker**

```bash
docker compose up -d --build
# Frontend: http://localhost:8088   ·   Backend (Swagger): http://localhost:8001/api/docs
```

> ⏱ **Lần đầu chạy lâu — không phải máy bị treo** (đo 21/11/2026 trên máy 8 GB RAM):
> - Build image backend **khoảng 15–20 phút** (cài thư viện AI: torch, transformers…). Những lần sau dùng lại cache, nhanh.
> - Backend khởi động lần đầu **khoảng 4 phút** (tạo bảng, nạp 4.509 khóa học / 5.893 kỹ năng, nạp đề ôn tập).
>   Mở Swagger thấy được là dùng được.
> - Sau đó vài phút backend còn **tải mô hình embedding** (~470 MB) ở nền và tính vector cho tài liệu ôn tập —
>   trong lúc này làm bài, chấm bài vẫn bình thường.
> - Máy ít RAM: chỉ cần luồng ôn tập thì có thể bỏ 2 dịch vụ LLM cục bộ:
>   `docker compose up -d postgres qdrant && docker compose up -d --no-deps backend frontend`.

**Cách 2 — chạy dev trên máy** (Docker chỉ chạy PostgreSQL + Qdrant)

```bash
docker compose up -d postgres qdrant

cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000     # Swagger: http://localhost:8000/api/docs

cd ../frontend && npm install && npm run dev   # http://localhost:5173
```

**Dữ liệu khởi tạo — tự động khi backend khởi động trên database mới:** tạo bảng, nạp kỹ năng / khóa học /
lộ trình mẫu (`backend/app/core/seed_data/seed_data_code.py`), nạp ngân hàng đề ôn tập + embedding
(`review_autoseed.py`, chỉ khi chưa có đề). Không cần chạy migration hay script seed bằng tay.

**Đổi cấu trúc database (cả nhóm):** backend tự nâng database lên migration mới nhất (Alembic) mỗi lần khởi động.
Bảng MỚI vẫn được tạo tự động từ model; nhưng **sửa bảng có sẵn** (thêm / đổi / xóa cột, index, CHECK) thì phải viết
migration trong `backend/alembic/versions` (`python -m alembic revision --autogenerate -m "..."` trong thư mục `backend`,
đọc lại file sinh ra rồi commit cùng code) — `create_all` không sửa bảng đã có.

**Chạy tay khi cần** (trong thư mục `backend`; với Docker thêm `docker compose exec backend` phía trước):

```bash
python -m app.core.seed_data.create_admin --email <email> --full-name "Quản trị viên"   # tài khoản admin (hỏi mật khẩu)
python -m app.core.seed_data.seed_students --count 200                                 # học viên mẫu (demo)
python -m app.core.seed_data.seed_review --file data/review/course_<id>_en.json        # thêm đề vào DB đã có đề
python -m app.core.seed_data.build_embeddings
```

Xem hướng dẫn đầy đủ (gồm `VITE_USE_MOCK` để xem giao diện khi chưa có backend) tại [SETUP.md](SETUP.md).

## Tài liệu liên quan

| Tài liệu | Nội dung |
|---|---|
| [SETUP.md](SETUP.md) | Cài đặt và chạy dự án |
| [docs/structure.md](docs/structure.md) | Cấu trúc thư mục, ánh xạ endpoint → file, route frontend |
| [docs/conventions.md](docs/conventions.md) | Quy ước API, mã nguồn, Git, kiểm thử |
| [docs/api-endpoints.md](docs/api-endpoints.md) | Đặc tả endpoint |
| [docs/decisions.md](docs/decisions.md) | Quyết định đã chốt và các điểm còn cần quyết định |
| [docs/ui-animation/](docs/ui-animation/) | Báo cáo đối chiếu frontend với bản demo |

## Phạm vi phiên bản thử nghiệm

- Endpoint dữ liệu lộ trình lịch sử (`/api/admin/historical-learning-path*`) là **tùy chọn**.
- Các điểm còn chờ quyết định (gồm danh sách `feedback_type` và các endpoint còn thiếu ở trên) được theo dõi tập trung tại [docs/decisions.md](docs/decisions.md) §4 và §6.

## Nhóm thực hiện

| Thành viên | Phụ trách |
|---|---|
| _Tên_ | _Vai trò_ |
|Tống Quyết Tâm|AI Dev, Frontend Dev , Backend Dev|
|Nguyễn Lê Nhật Hòa|AI Dev, Frontend Dev , Backend Dev|
|Phạm Thanh Tuấn|Leader, Frontend Dev , Backend Dev|
|Đỗ Lê Khôi|Tester, Frontend Dev , Backend Dev|
