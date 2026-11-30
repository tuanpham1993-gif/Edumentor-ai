# HƯỚNG DẪN CÀI ĐẶT & CHẠY MODULE AI TUTOR (EDUMENTOR AI) TRÊN MÁY KHÁC

Tài liệu này hướng dẫn chi tiết từng bước để bất kỳ thành viên nào trong nhóm hoặc người chấm bài có thể cài đặt và chạy hoàn chỉnh tính năng **AI Tutor (Chatbot Cố Vấn Học Tập & Giải Đáp Kiến Thức)** của EduMentor AI trên một máy tính mới từ đầu.

---

## 1. YÊU CẦU CẦN CÀI ĐẶT TRƯỚC (PREREQUISITES)

Người dùng cần đảm bảo máy tính đã cài đặt các phần mềm sau:

1. **Git:** [Tải Git tại đây](https://git-scm.com/downloads)
2. **Python:** Phiên bản **3.11** hoặc **3.12+** (khi cài trên Windows nhớ tích chọn *"Add python.exe to PATH"*).
3. **Node.js:** Phiên bản **18.x** hoặc **20.x LTS** [Tải Node.js tại đây](https://nodejs.org/)
4. **Docker Desktop:** Đã bật và đang chạy [Tải Docker Desktop tại đây](https://www.docker.com/products/docker-desktop/)

---

## 2. LẤY MÃ NGUỒN VÀ CẤU HÌNH BIẾN MÔI TRƯỜNG (`.env`)

### Bước 2.1: Clone dự án và checkout đúng nhánh
Mở Terminal / PowerShell và chạy:
```bash
git clone <URL_REPO_EDUMENTOR>
cd Edumentor-ai
git checkout review/featrure    # Hoặc nhánh chứa mã nguồn AI Tutor của bạn
```

### Bước 2.2: Tạo file cấu hình `.env` cho Backend
Tại thư mục gốc của dự án, sao chép file mẫu:
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  Copy-Item .env.example backend/.env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  cp .env.example backend/.env
  ```

### Bước 2.3: Điền các API Key quan trọng vào file `.env`
Mở file `.env` (hoặc `backend/.env`) và điền các khóa sau:
```env
# 1. Khóa Google Gemini (BẮT BUỘC cho Router, Knowledge, Code, Q&A)
# Lấy miễn phí tại: https://aistudio.google.com/app/apikey
LLM_API_KEY=AIzaSy...
LLM_MODEL=gemini-2.5-flash-lite

# 2. Khóa Tavily Search (BẮT BUỘC để trích xuất giáo trình thực tế và chi tiết bài học MOOC)
# Đăng ký lấy 1,000 lượt search miễn phí tại: https://tavily.com
TAVILY_API_KEY=tvly-...

# 3. Kết nối CSDL PostgreSQL & Vector Database Qdrant
DATABASE_URL=postgresql+psycopg://edumentor:edumentor123@localhost:5433/edumentor_db
QDRANT_HOST=localhost
QDRANT_PORT=6335
```

> 💡 **Mẹo:** Nếu người chạy thử không có file `.env`, họ vẫn có thể nhập API Key Gemini trực tiếp trên giao diện Frontend thông qua nút **"Cài đặt API Key"** ở góc phải màn hình chat AI Tutor.

---

## 3. KHỞI ĐỘNG DATABASE, VECTOR STORE & NẠP DỮ LIỆU TỰ ĐỘNG BẰNG DOCKER

Trong `docker-compose.yaml` đã cấu hình sẵn cả 3 dịch vụ: **PostgreSQL**, **Qdrant** và **Ingestion** (tự động nạp vector dữ liệu). Người dùng chỉ cần chạy **đúng 1 lệnh duy nhất**:

```bash
# Tại thư mục gốc dự án:
docker compose up -d postgres qdrant ingestion
```

Docker sẽ tự động thực hiện:
1. Khởi động **PostgreSQL** (cổng `5433`).
2. Khởi động **Qdrant Vector Database** (cổng `6335`).
3. Chờ 2 dịch vụ trên sẵn sàng (healthy), sau đó **tự động chạy container `ingestion`** để nạp toàn bộ khóa học, kỹ năng và vector embedding vào Qdrant.
4. Khi nạp xong dữ liệu, container `ingestion` sẽ tự động thoát (Exited) mà **không cần người dùng phải gõ bất kỳ lệnh Python nào thủ công**.

Kiểm tra trạng thái:
```bash
docker ps -a
```
- `edumentor_postgres`: `Up (healthy)`
- `edumentor_qdrant`: `Up (healthy)`
- `edumentor_ingestion`: `Exited (0)` (đã nạp xong thành công).

---

## 4. CÀI ĐẶT VÀ KHỞI ĐỘNG BACKEND (PYTHON / FASTAPI)

Mở một cửa sổ Terminal mới:

### Bước 4.1: Tạo môi trường ảo và cài đặt thư viện
```bash
# 1. Di chuyển vào thư mục backend
cd backend

# 2. Tạo môi trường ảo (Virtual Environment)
python -m venv venv

# 3. Kích hoạt môi trường ảo:
# Trên Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Trên macOS / Linux:
source venv/bin/activate

# 4. Cài đặt các thư viện phụ thuộc
pip install --upgrade pip
pip install -r requirements.txt
```

### Bước 4.2: Chạy Migration CSDL
```bash
alembic upgrade head
```
*(Lưu ý: Do bước 3 đã dùng Docker Ingestion nạp sẵn vector vào Qdrant rồi, nên ở đây KHÔNG CẦN chạy thêm lệnh python ingest nữa!)*

### Bước 4.3: Khởi động Backend Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- Khi màn hình hiện `Application startup complete` và `Uvicorn running on http://0.0.0.0:8000`, Backend đã sẵn sàng.
- Tài liệu API Swagger có thể xem tại: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 5. CÀI ĐẶT VÀ KHỞI ĐỘNG FRONTEND (REACT + VITE)

Mở một cửa sổ Terminal khác:

```bash
# 1. Di chuyển vào thư mục frontend
cd frontend

# 2. Cài đặt các package npm
npm install

# 3. Khởi động giao diện phát triển
npm run dev
```
Giao diện sẽ chạy tại: [http://localhost:5173](http://localhost:5173)

---

## 6. CÁCH TRUY CẬP VÀ TRẢI NGHIỆM AI TUTOR

Sau khi cả Backend và Frontend đều đã chạy, người dùng có thể trải nghiệm AI Tutor theo 2 cách:

### Cách 1: Trang Chuyên Biệt AI Tutor (Đầy đủ tính năng nhất)
- Mở trình duyệt và truy cập: **[http://localhost:5173/tutor](http://localhost:5173/tutor)**
- Tại đây, người dùng có thể:
  - Trò chuyện toàn màn hình với AI Tutor.
  - Quản lý danh sách các phiên trò chuyện (lịch sử chat, tạo phiên mới, đổi tên phiên).
  - Bấm vào biểu tượng ⚙️ (Cài đặt) ở góc phải để nhập API Key Gemini cá nhân (nếu không cấu hình trong `.env`).
  - Sử dụng các gợi ý câu hỏi nhanh (Suggested Prompts).
  - Nhấp vào link bài học Coursera mở tab mới trực tiếp.
  - Sao chép nhanh khối mã nguồn với nút "Sao chép".

### Cách 2: Bong Bóng Chat Nổi (Floating Widget)
- Bất kỳ trang nào trên website (Trang chủ, Danh mục khóa học, AI Lộ trình, Ôn tập...), nhìn ở góc dưới bên phải màn hình sẽ có **Biểu tượng đèn AI Tutor màu vàng cam**.
- Nhấp vào biểu tượng để mở cửa sổ chat nhanh mà không cần rời khỏi trang đang học.

---

## 7. KIỂM TRA ĐỘ CHÍNH XÁC BẰNG BỘ TEST TỰ ĐỘNG (AUTOMATION TEST)

Người chấm bài hoặc thành viên nhóm có thể kiểm tra ngay chất lượng của Chatbot với bộ 44 câu hỏi mẫu đã chuẩn bị sẵn:

Mở Terminal tại thư mục gốc dự án (đã kích hoạt `venv`):

```bash
# 1. Chạy kiểm tra nhanh toàn bộ 44 câu hỏi (Router & Intent):
python backend/scripts/evaluate_tutor.py --mode router

# 2. Kiểm tra nhóm người mới bắt đầu, mô tả đời thường (10 câu):
python backend/scripts/evaluate_tutor.py --category vague_goal_discovery

# 3. Kiểm tra riêng nhóm tra cứu giáo trình & web search MOOC:
python backend/scripts/evaluate_tutor.py --category course_curriculum

# 4. Kiểm tra riêng nhóm sửa lỗi code (Code Debugging):
python backend/scripts/evaluate_tutor.py --category code_debugging

# 5. Xuất báo cáo kết quả ra file Markdown:
python backend/scripts/evaluate_tutor.py --export docs/Tutor-Evaluation-Report.md
```

---

## 8. XỬ LÝ CÁC LỖI THƯỜNG GẶP (TROUBLESHOOTING)

| Lỗi gặp phải | Nguyên nhân | Cách khắc phục |
|---|---|---|
| **Lỗi `getaddrinfo failed` hoặc không trả lời** | Máy chưa cấu hình `LLM_API_KEY` hoặc mạng bị chặn | Kiểm tra khóa Gemini trong `.env` hoặc bấm nút cài đặt API key trên giao diện web để nhập key cá nhân. |
| **Lỗi cổng `5433` hoặc `6335` bị chiếm** | Có dịch vụ PostgreSQL hoặc Qdrant khác đang chạy | Tắt các dịch vụ chiếm cổng hoặc chạy `docker compose down` rồi `docker compose up -d postgres qdrant`. |
| **Lỗi PowerShell: `running scripts is disabled`** | Chính sách bảo mật ExecutionPolicy của Windows | Chạy lệnh `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` trên PowerShell rồi thử lại. |
| **Lỗi `ModuleNotFoundError: No module named 'app'`** | Python không tìm thấy thư mục gốc backend | Đặt biến môi trường `$env:PYTHONPATH='backend'` (PowerShell) hoặc `export PYTHONPATH=backend` (Linux/Mac). |
| **Qdrant báo lỗi `400 Bad Request`** | Gửi chuỗi text trần thay vì vector embedding | Module AI Tutor đã được cấu hình tự động encode text sang vector 384 chiều trước khi gửi tới Qdrant, đảm bảo chạy đúng phiên bản mới nhất trên nhánh. |
