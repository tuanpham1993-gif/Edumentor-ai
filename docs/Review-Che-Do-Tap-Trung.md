# Chế độ làm bài tập trung — thiết kế và kế hoạch

Người phụ trách: Tuấn · Lập và chỉnh ngày 29/11/2026 · Trạng thái: **đã code bước 1–3, chờ Tuấn thử tay (bước 4); chưa commit**

## 1. Mục tiêu

Khi làm bài ôn tập, học viên chỉ thấy phần làm bài, mở toàn màn hình nếu trình duyệt cho phép.

**Giới hạn:** không chặn được phím Esc, tab hoặc cửa sổ khác, màn hình thứ hai, điện thoại. Gọi là **"chế độ làm bài tập trung"**, không gọi "chống gian lận".

## 2. Kết quả kiểm tra code hiện tại (29/11, commit `6233b10`)

| Câu hỏi | Hiện tại | Ở đâu |
|---|---|---|
| Chuyển thẳng vào trang làm bài ở đâu? | Soạn xong (`done`) thì **tự gọi** bắt đầu, rồi chuyển sang `/review/:attemptId` | `ReviewStartPage.jsx` dòng 93–101 (tự gọi) và 71–91 (`handleStart`, chuyển trang ở dòng 85) |
| Lượt làm tạo lúc nào? | Khi gọi API bắt đầu (`POST …/review-attempts`) và đề ráp được. Kỹ năng thiếu câu: API trả 202 và **chưa tạo lượt**; AI soạn xong cũng chưa tạo lượt, chỉ tạo ở lần gọi sau | `review_service.start_attempt`, `skill_review_service.start_skill_attempt`, `save_new_attempt` |
| Bấm bắt đầu khi đang có bài dở? | Trả lại đúng lượt đó. Mỗi khóa / kỹ năng tối đa 1 lượt dở, mỗi người tối đa 5 | `get_in_progress`, `REVIEW_MAX_UNFINISHED` |
| Có tính giờ không? | **Không** có giới hạn thời gian, không có đồng hồ làm bài. Chỉ có `started_at` (đặt lúc tạo lượt, dùng để hiển thị và sắp xếp). Đồng hồ trên trang làm bài là thời gian chờ nộp lại | `models/review_attempt.py` |
| Điểm đạt | `pass_score` có ở cả ôn theo khóa và theo kỹ năng, lấy từ `REVIEW_PASS_SCORE` = 6.0 | `config.py`, API thông tin ôn tập |
| Lối vào trang làm bài | Nút bắt đầu / tiếp tục (dòng 250); link "Tiếp tục" trong danh sách đủ 5 bài dở (dòng 311); "Mở bài đang làm" ở trang kết quả; gõ địa chỉ hoặc F5 | `ReviewStartPage.jsx`, `ReviewResultPage.jsx` |

## 3. Luồng vào bài

1. Bấm **Bắt đầu ôn tập** (trang Bắt đầu ôn).
2. Kỹ năng thiếu câu → màn "AI đang soạn đề mới…" (đã có). Kỹ năng đã đủ câu → sang thẳng bước 4.
3. Soạn lỗi → báo lỗi + **Thử lại** (đã có).
4. Đề sẵn sàng → hộp xác nhận (mục 3.1).
5. **Bắt đầu làm bài** → gọi `requestFullscreen()` **ngay trong sự kiện bấm**, trước khi gọi server → phủ màn **"Đang mở bài..."** → tạo lượt → chuyển sang `/review/:attemptId`; màn phủ giữ tới khi trang làm bài hiện ra.
   - Tạo lượt lỗi, hoặc server báo còn phải soạn thêm → bỏ màn phủ, thoát toàn màn hình, hiện lỗi hoặc tiến độ.
6. **Để sau** → **chỉ đóng hộp thoại**, giống Esc và bấm ra ngoài. Không tạo lượt, không đổi gì ở Lịch sử. Câu hỏi đã nằm trong ngân hàng nên lần sau không phải gọi AI.

Ghi chú:

- Hộp xác nhận áp dụng cho mọi lần bắt đầu **bài mới**, kể cả kỹ năng đã sẵn đề và ôn theo khóa. Bài đang dở thì bấm **Tiếp tục làm bài** là vào luôn, không hỏi lại.
- Bỏ đoạn tự gọi bắt đầu khi soạn xong.
- Rời trang lúc AI đang soạn, quay lại sau: bấm "Bắt đầu ôn tập" thì ra hộp xác nhận.
- Lượt "Để sau" không được tạo, nên đề cụ thể (câu nào, thứ tự nào) được rút lúc bấm "Bắt đầu làm bài".

### 3.1. Nội dung hộp xác nhận

| Dòng | Chữ |
|---|---|
| Tiêu đề | Đề ôn tập đã sẵn sàng |
| 1 | *\<kỹ năng hoặc khóa\>* · *\<số câu\>* câu |
| 2 (hỗ trợ toàn màn hình) | Bài làm mở toàn màn hình để bạn tập trung. Nhấn Esc nếu muốn thoát toàn màn hình. |
| 2 (không hỗ trợ) | Bài làm mở ở chế độ tập trung. |
| 3 | Câu trả lời được lưu tự động, bạn có thể tạm rời và làm tiếp sau. |
| 4 | Đạt từ *\<X\>*/10 điểm sẽ được công nhận kỹ năng. |
| Nút | **[Để sau]** **[Bắt đầu làm bài]** |

- `<số câu>` = `structure.total_questions`; `<X>` = `pass_score` (hiện là 6). Không có `pass_score` thì bỏ dòng 4.
- Dòng 4 dùng cho cả ôn theo khóa (đã kiểm `complete_if_first_pass` 29/11): đạt khi đang học khóa → khóa Hoàn thành và mọi kỹ năng của khóa thành "Đã biết". Khóa đã hoàn thành thì kỹ năng đã được ghi nhận từ trước.

## 4. Chế độ tập trung (trang `/review/:attemptId`)

| Phần | Trên trang làm bài |
|---|---|
| Menu, menu tài khoản, chuông | Ẩn |
| Chân trang | Ẩn |
| Chatbox AI Tutor | Ẩn (đoạn chat còn nguyên khi rời trang) |
| Logo, tên bài, trạng thái lưu, **Tạm rời, làm tiếp sau** | Giữ |

Trang `/review/:attemptId/result`, Lịch sử, Bắt đầu ôn giữ giao diện thường.

### 4.1. Quy tắc đường dẫn

`utils/examRoute.js` khai báo một hằng `'/review/:attemptId'`; router (`routes/index.jsx`) và `isExamPath()` (dùng `matchPath` của React Router) **cùng dùng hằng đó**.

| Là trang làm bài | Không phải |
|---|---|
| `/review/65` · `/review/65/` · `/REVIEW/65` | `/review/65/result` · `/review/65/result/` · `/review` · `/review/` · `/me/review-history` · `/courses/312/review` · `/skills/1111/review` · `/mentor/review` · `/tutor` · `/` |

Đã chạy thử `matchPath` với cả 13 đường dẫn trên (29/11): đúng cả 13.

### 4.2. Ẩn chatbox mà không sửa file của Tâm

Chatbox được vẽ ở `App.jsx`, không phải `PageLayout.jsx`. Đặt điều kiện ngay đó: một thành phần nhỏ trong `App.jsx` (nằm trong `BrowserRouter`) bọc chatbox bằng `<div hidden={isExamPath(pathname)}>`.

- Dùng **ẩn** chứ không bỏ vẽ, vì bỏ vẽ sẽ mất đoạn chat đang mở.
- Chatbox định vị cố định và không dùng portal, nên ẩn thẻ bọc là ẩn hết, kể cả hộp nhập API key.
- `TutorFloatingWidget.jsx` **không sửa**.

## 5. Toàn màn hình

Đổi 29/11 sau khi thử tay: bỏ thanh nhắc "không ép", thay bằng **hộp khóa** — ngoài toàn màn hình thì không làm bài được.

| Tình huống | Xử lý |
|---|---|
| Ở trang làm bài nhưng không toàn màn hình (thoát bằng Esc, F5, gõ địa chỉ…) | **Khóa bài** (hộp bên dưới): không vẽ câu hỏi, lưu câu trả lời ngay |
| Bấm "Vào toàn màn hình để làm tiếp" | Làm tiếp đúng câu đang xem, câu trả lời còn nguyên |
| Nộp bài | `exitFullscreen()` → trang kết quả. Đang chấm mà nhấn Esc thì **không** khóa |
| Tạm rời | `exitFullscreen()` → trang Bắt đầu ôn |
| Nút quay lại của trình duyệt, đổi trang kiểu khác | Cũng thoát toàn màn hình |
| "Tiếp tục làm bài" (trang Bắt đầu ôn, danh sách bài dở), "Mở bài đang làm" (trang kết quả) | Bật toàn màn hình ngay trong sự kiện bấm |
| Trình duyệt không hỗ trợ (thường là iPhone Safari) | **Không khóa**, chỉ dùng chế độ tập trung, không báo lỗi |
| Trình duyệt hỗ trợ nhưng từ chối yêu cầu | Báo một câu rồi **mở khóa** |

Hộp khóa:

> **Cần toàn màn hình để làm bài**
> Câu trả lời đã được lưu. *(lưu lỗi thì báo "Chưa lưu được câu trả lời mới nhất." kèm nút Lưu lại)*
> **[Vào toàn màn hình để làm tiếp]** (nút chính, màu cam)
> **[Tạm rời bài]**

Khóa nằm ở trình duyệt nên người rành kỹ thuật vẫn vượt được; xem giới hạn ở mục 1.

### 5.1. Bố cục trang làm bài

Khối làm bài căn giữa màn hình theo cả hai chiều, rộng tối đa 1360px; thẻ câu hỏi cao tối thiểu 380–620px theo chiều cao màn hình (điện thoại: không ép chiều cao); ô tự luận giãn hết thẻ; bảng số câu ghim cách mép trên 24px.

## 6. Thời gian làm bài

Hiện không có giới hạn thời gian, đợt này **không thêm cột**. Lượt chỉ được tạo khi bấm "Bắt đầu làm bài", nên `started_at` đã đúng là thời điểm bắt đầu.

## 7. Kỹ thuật

| File | Việc | Bước |
|---|---|---|
| `frontend/src/utils/examRoute.js` (mới) | Hằng đường dẫn + `isExamPath()` | 1 |
| `frontend/src/utils/examRoute.test.js` (mới) | Test 13 đường dẫn ở mục 4.1 | 1 |
| `frontend/package.json` | Thêm `"test": "node --test"` (không thêm thư viện) | 1 |
| `routes/index.jsx` | Dùng hằng đường dẫn | 1 |
| `PageLayout.jsx` | Ẩn menu, chân trang ở trang làm bài | 1 |
| `App.jsx` | Ẩn chatbox; thoát toàn màn hình khi đường dẫn không còn là trang làm bài | 1, 3 |
| `ReviewQuizPage.jsx` | Logo; hộp khóa; căn giữa | 1, 3 |
| `ReviewStartPage.jsx` | Bỏ tự mở đề; bấm bắt đầu thì hỏi lại thông tin mới rồi mới quyết định (vào bài dở / cho AI soạn / hiện hộp) | 2 |
| `ReviewStartDialog.jsx` (mới) | Hộp xác nhận và màn "Đang mở bài..." | 2 |
| `GenerationProgress.jsx` | Đổi câu "đang mở đề…" thành "Đã soạn xong đề" | 2 |
| `frontend/src/utils/fullscreen.js` (mới) | Bật / thoát / kiểm tra hỗ trợ (`document.fullscreenEnabled`), bật cho cả trang (`documentElement`) để hộp thoại vẫn hiện | 3 |
| `ReviewResultPage.jsx` | Bật toàn màn hình ở "Mở bài đang làm" | 3 |

**Không đổi backend, không đổi database.**

Lưu ý: không đặt việc thoát toàn màn hình vào bước dọn dẹp của trang làm bài. StrictMode (đang bật trong `main.jsx`) chạy dọn dẹp ngay sau lần vẽ đầu khi phát triển, sẽ thoát toàn màn hình vừa bật. Làm theo thay đổi đường dẫn ở `App.jsx` (đổi so với bản đầu dự kiến đặt ở `PageLayout`: hết phiên đăng nhập thì chuyển sang `/login`, nằm ngoài `PageLayout`). `fullscreen.test.js` kiểm các ca của `fullscreen.js`.

## 8. Kế hoạch và ước lượng

| Bước | Việc | Ước tính |
|---|---|---|
| 1 | Chế độ tập trung (mục 4) + `examRoute.js` + `npm test` | 1 giờ 15 |
| 2 | Hộp xác nhận, bỏ tự mở đề, màn "Đang mở bài..." (mục 3) | 1 giờ |
| 3 | Toàn màn hình + thanh nhắc (mục 5) | 1 giờ 15 |
| 4 | Kiểm tra: `npm test`, `npm run build`, thử tay mục 9, sửa lỗi | 1 giờ |
| | **Tổng** | **khoảng 4 giờ 30** |

Sau mỗi bước chạy `npm test` và `npm run build`. Mỗi bước một commit, dùng được riêng; **commit và push chỉ khi Tuấn bảo**. Làm trên `tuan/skill-review`. Hết giờ thì dừng sau bước đã ổn gần nhất.

Thứ tự phụ thuộc: bước 2 xong mà chưa có bước 3 thì hộp xác nhận hiện câu "Bài làm mở ở chế độ tập trung."

**File dùng chung bị sửa:** `App.jsx`, `PageLayout.jsx`, `routes/index.jsx`, `package.json`. Báo nhóm sau khi gộp.

## 9. Thử tay

- [ ] Vào trang làm bài: không còn menu, chuông, chân trang, chatbox. Rời trang thì hiện lại, đoạn chat cũ còn.
- [ ] Kỹ năng đủ câu: Bắt đầu → hộp xác nhận → "Đang mở bài..." → toàn màn hình.
- [ ] Kỹ năng thiếu câu: màn chờ → hộp xác nhận (không tự mở đề). Soạn lỗi → Thử lại.
- [ ] "Để sau", Esc, bấm ra ngoài → hộp đóng, không có bài dở nào được tạo.
- [ ] Tạo lượt lỗi (tắt backend) → thoát toàn màn hình, hiện lỗi.
- [ ] Đủ 5 bài dở mà bấm Bắt đầu làm bài (tạo bài thứ 5 ở tab khác khi hộp đang mở) → thoát toàn màn hình, hiện danh sách bài dở có sẵn.
- [ ] Esc giữa bài → hộp khóa, không thấy câu hỏi; vào lại thì đúng câu đang xem, chữ đang gõ còn nguyên.
- [ ] Trắc nghiệm và tự luận đều căn giữa; chuyển câu thì nút không nhảy.
- [ ] Nộp bài, Tạm rời, nút quay lại → thoát toàn màn hình.
- [ ] F5 giữa bài → chế độ tập trung giữ, có hộp khóa.
- [ ] Hộp xác nhận nộp bài hiện đúng khi đang toàn màn hình.
- [ ] Điện thoại: iPhone không báo lỗi; Android gõ câu tự luận không bị bật ra.
