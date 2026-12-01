    # BUSINESS ANALYSIS DOCUMENT
## Dự án EduMentor AI
---

# 1. Bối cảnh và vấn đề thực tiễn

Sự phát triển của các nền tảng học trực tuyến như Coursera, Udemy và edX mang đến nguồn tri thức phong phú, nhưng cũng khiến người học, đặc biệt là người mới bắt đầu, khó lựa chọn khóa học và xác định các kỹ năng tiên quyết để đạt được mục tiêu nghề nghiệp.

Bên cạnh đó, quá trình tự học lập trình thường gặp trở ngại do lỗi cú pháp, khái niệm phức tạp và thiếu sự hỗ trợ kịp thời khi gỡ lỗi.

# 2. Mục tiêu dự án

EduMentor AI hướng đến các mục tiêu sau:

- **Cá nhân hóa lộ trình học tập:** Phân tích hồ sơ người học, kinh nghiệm và ràng buộc học tập để cá nhân hóa lộ trình.
- **Hỗ trợ tự học lập trình:** Cung cấp trợ lý AI có khả năng giải thích kiến thức, hỗ trợ gỡ lỗi và tạo bài tập thực hành.
- **Theo dõi tiến trình học tập:** Lưu trữ lộ trình, trạng thái học tập và kết quả ôn tập để người học theo dõi quá trình phát triển kỹ năng.

# 3. Phạm vi dự án (Project Scope)

## 3.1. Phạm vi thực hiện (In Scope)

- **Quản lý khóa học và kỹ năng:** Lưu trữ, tìm kiếm và hiển thị thông tin khóa học, kỹ năng và mối quan hệ tiên quyết giữa các kỹ năng.
- **Phân tích mục tiêu và hồ sơ người học:** Phân tích mục tiêu bằng ngôn ngữ tự nhiên, xác định loại mục tiêu, vai trò nghề nghiệp mong muốn, thông tin nghề nghiệp, kinh nghiệm thực tế, kỹ năng hiện có, chứng chỉ và ràng buộc thời gian học tập
- **Xác định kỹ năng mục tiêu:** Đối với mục tiêu nghề nghiệp, hệ thống ánh xạ vai trò mong muốn với danh mục vai trò và truy xuất các kỹ năng mục tiêu tương ứng. Đối với mục tiêu dự án hoặc mục tiêu học tập, hệ thống xác định các kỹ năng cần thiết từ yêu cầu của người dùng và đối chiếu với danh mục kỹ năng hiện có.
- **Gợi ý lộ trình học tập:** hệ thống xem xét các kỹ năng đã biết, đang học và chưa có đủ bằng chứng để xác định, nhằm hạn chế việc đề xuất học lại những nội dung người dùng đã có.
- **Gợi ý khóa học:** hân tích thông tin thời lượng khóa học, ước lượng workload cho từng kỹ năng và tổng workload của lộ trình. Sử dụng thời gian học khả dụng và thời hạn mục tiêu của người dùng để ưu tiên các khóa học có thời lượng phù hợp.
- **Trợ lý gia sư AI:** Hỗ trợ giải thích kiến thức, phân tích lỗi lập trình coding.
- **Ôn tập và theo dõi tiến trình:** Cung cấp câu hỏi trắc nghiệm dựa trên kỹ năng có trong khóa học, lưu kết quả ôn tập và theo dõi trạng thái học tập.
- **Quản lý dữ liệu người dùng:** Lưu trữ hồ sơ, lộ trình và lịch sử học tập để hỗ trợ cá nhân hóa.
- **Liên hệ và phản hồi:** Người học gửi góp ý về khóa học hoặc hệ thống; Admin xem, lọc và trả lời qua email.
- **Hỗ trợ nhanh:** Bong bóng hỗ trợ ở góc màn hình với liên kết GitHub, Zalo, trang Liên hệ và AI tư vấn khóa học.

## 3.2. Phạm vi không thực hiện (Out of Scope)

- Phát triển ứng dụng di động độc lập.
- Xây dựng hoặc lưu trữ nội dung video bài giảng của các nền tảng bên ngoài.
- Tự động đăng ký hoặc thanh toán khóa học thay người dùng.
- Đào tạo lại mô hình liên tục theo thời gian thực.
- Triển khai hệ thống ở quy mô thương mại lớn với khả năng mở rộng và độ sẵn sàng cấp doanh nghiệp.

# 4. Các bên liên quan và vai trò người dùng


## 4.1. Vai trò người dùng (User Roles)

EduMentor AI xác định ba vai trò: **Khách (Guest)**, **Người dùng (User, còn gọi là Học viên)** và **Quản trị viên (Admin)**. Khách là người chưa đăng nhập, không có tài khoản và không được lưu trong bảng người dùng. Tài khoản chỉ có hai vai trò lưu trong cơ sở dữ liệu: `student` và `admin`.

### 4.1.0. Khách (Guest)

Khách là người truy cập chưa đăng nhập.

Khách có thể:
- Đăng ký tài khoản, đăng nhập, yêu cầu đặt lại mật khẩu khi quên.
- Xem danh mục khóa học: tìm kiếm, lọc theo cấp độ, sắp xếp theo đánh giá.
- Xem trang Liên hệ ở chế độ chỉ đọc: thấy thông tin liên hệ, form gửi phản hồi bị khóa kèm lời mời đăng nhập.
- Dùng bong bóng hỗ trợ: liên kết GitHub, Zalo, Liên hệ và hỏi AI tư vấn khóa học (câu chào dành cho khách).

Khách không thể lưu khóa học, tham gia khóa học, tạo lộ trình, dùng AI Tutor hay làm bài ôn tập; khi bấm các chức năng này, hệ thống chuyển tới trang đăng nhập.

### 4.1.1. Người dùng (User)

Người dùng là người học sử dụng EduMentor AI để xác định mục tiêu nghề nghiệp, tạo lộ trình học tập cá nhân hóa, tìm kiếm khóa học phù hợp và nhận hỗ trợ học tập từ AI.

Người dùng có thể: 
- Đăng nhập, đăng xuất, đổi mật khẩu và quản lý hồ sơ cá nhân (họ tên, ảnh đại diện; email chỉ đọc). 
- Chọn giao diện Tối hoặc Sáng. 
- Gửi mục tiêu nghề nghiệp hoặc mục tiêu dự án thông qua System Consultant. 
- Tạo, xem và quản lý các lộ trình học tập của bản thân.
- Khám phá các kỹ năng trong lộ trình và xem các khóa học được đề xuất. 
- Lưu khóa học để xem sau (bookmark) hoặc cập nhật trạng thái khóa học thành đang học (ongoing), đã hoàn thành (completed) hoặc đã từ bỏ (abandon). 
- Tương tác với AI Tutor để đặt câu hỏi, hiểu các khái niệm và nhận hỗ trợ lập trình. 
- Làm bài ôn tập 15 câu (trắc nghiệm và tự luận) theo từng khóa học đang học, tạm rời và làm tiếp bài dở, xem kết quả, đáp án, nhận xét chấm tự luận và lịch sử ôn tập. 
- Gửi phản hồi về một khóa học hoặc về hệ thống qua trang Liên hệ. 
- Hỏi AI tư vấn khóa học qua bong bóng hỗ trợ. 
- Xem và quản lý hồ sơ kỹ năng cùng lịch sử học tập cá nhân.

### 4.1.2. Quản trị viên (Admin)
Quản trị viên chịu trách nhiệm quản lý dữ liệu nền và cấu hình cần thiết để EduMentor AI hoạt động nhất quán.

Quản trị viên có thể: 
- Quản lý Khóa học. 
- Quản lý các mối quan hệ giữa kỹ năng, bao gồm kỹ năng tiên quyết, kỹ năng liên quan và kỹ năng mở rộng. 
- Quản lý dữ liệu khóa học và mối quan hệ giữa khóa học với kỹ năng. 
- Tạo và duy trì các mẫu lộ trình học tập cơ sở, bao gồm các nút kỹ năng và mối quan hệ giữa chúng. 
- Kiểm tra và quản lý dữ liệu lịch sử về lộ trình học tập được sử dụng bởi hệ thống đề xuất.
- Xem, tìm kiếm và lọc phản hồi của học viên theo đối tượng (khóa học hoặc hệ thống), loại và thời gian; trả lời người gửi qua email. 
- Xem (chỉ đọc) lộ trình học tập và tiến độ kỹ năng của từng người dùng, cùng các mục tiêu lộ trình phổ biến. 
- Quản lý ngân hàng câu hỏi ôn tập của từng kỹ năng. 
- Xem lại câu tự luận do AI chấm bị gắn cờ (trang Kết Quả - AI Chấm) và chấm lại từng ý khi cần. 


Quyền quản trị phải được giới hạn cho các tài khoản được cấp phép. Người dùng thông thường không được phép chỉnh sửa dữ liệu dùng chung của hệ thống hoặc lộ trình riêng của người dùng khác.

## 4.2. Các bên liên quan (Stakeholders)

| Bên liên quan | Mối quan tâm hoặc trách nhiệm |
|---------------|------------------------------|
| Người học / Người dùng cuối | Sử dụng lộ trình học tập, đề xuất khóa học, gia sư AI và bài đánh giá kỹ năng để hỗ trợ mục tiêu học tập cá nhân. |
| Nhóm dự án / Nhóm phát triển | Phân tích, thiết kế, xây dựng, kiểm thử và bảo trì giao diện, backend, cơ sở dữ liệu, thành phần AI và logic đề xuất. |
| Quản trị viên hệ thống | Duy trì danh mục kỹ năng, đồ thị kỹ năng, dữ liệu khóa học, mẫu lộ trình và các bộ dữ liệu hỗ trợ. |
| Nhà cung cấp khóa học / Nền tảng MOOC | Cung cấp link khóa học và trang khóa học bên ngoài mà EduMentor AI liên kết đến. Nhà cung cấp vẫn chịu trách nhiệm về nội dung, đăng ký, giá và dịch vụ học tập trên nền tảng của họ. |
| Mô hình AI / LLM | Trong phạm vi nguyên mẫu hiện tại, nhóm dự án dự kiến thử nghiệm mô hình mã nguồn mở từ Hugging Face và tinh chỉnh bằng QLoRA trên Google Colab nếu tài nguyên GPU miễn phí khả dụng. |
| Giảng viên hướng dẫn / Người đánh giá học thuật | Đánh giá phạm vi, yêu cầu, quá trình triển khai và kết quả dự án phục vụ mục đích học thuật. |

## 4.3. Nguyên tắc phân quyền và truy cập

-   **Quyền của Khách:** Chỉ các chức năng công khai (đăng ký, đăng nhập, quên mật khẩu, danh mục khóa học, trang Liên hệ chỉ đọc, bong bóng hỗ trợ) được dùng khi chưa đăng nhập. Mọi chức năng khác yêu cầu đăng nhập.
-   **Tách biệt dữ liệu người dùng:** Người dùng chỉ được xem và chỉnh
    sửa hồ sơ, lộ trình học tập, trạng thái theo dõi khóa học và lịch sử
    đánh giá của chính mình.
-   **Phân quyền quản trị:** Chỉ tài khoản Admin được ủy quyền mới có
    thể chỉnh sửa danh mục dùng chung, quan hệ kỹ năng, mẫu lộ trình cơ
    sở và dữ liệu quản trị.
-   **Ranh giới với dịch vụ bên ngoài:** EduMentor AI cung cấp liên kết
    đến các nhà cung cấp khóa học bên ngoài nhưng không trực tiếp quản
    lý việc đăng ký học hoặc nội dung khóa học của họ.

# 5. QUY TRÌNH NGHIỆP VỤ VÀ USE CASES

## 5.1. Quy trình nghiệp vụ tổng quát (General Business Workflow)

EduMentor AI hỗ trợ người dùng xây dựng lộ trình học tập cá nhân hóa và tìm kiếm các khóa học phù hợp. Hệ thống cho ra các kĩ năng cần thiết cho mục tiêu người dùng từ LLM, danh mục kỹ năng, mối quan hệ giữa các kỹ năng, dữ liệu khóa học và dữ liệu lộ trình học tập trong quá khứ để hỗ trợ quá trình đề xuất.

Quy trình nghiệp vụ tổng quát bao gồm các bước sau:

**Bước 1: Cung cấp mục tiêu học tập**
Người dùng nhập mục tiêu nghề nghiệp hoặc mục tiêu dự án cho AI. Người dùng có thể cung cấp thêm thông tin về vị trí công việc hiện tại, cấp độ nghề nghiệp, kinh nghiệm thực tế, kỹ năng hiện có, chứng chỉ, lĩnh vực kỹ thuật quan tâm và thời gian có thể dành cho việc học.
Hệ thống có thể kết hợp thông tin người dùng nhập với hồ sơ và lịch sử học tập đã được lưu trữ.

**Bước 2: Phân tích mục tiêu**
Sử dụng mô hình Qwen3-1.7B đã được tinh chỉnh để phân tích yêu cầu bằng ngôn ngữ tự nhiên.
Hệ thống xác định:
- Loại mục tiêu, chẳng hạn mục tiêu nghề nghiệp hoặc mục tiêu dự án.
- Vai trò nghề nghiệp hiện tại và vai trò mong muốn, nếu có.
- Kỹ năng và công nghệ liên quan đến mục tiêu.
- Kinh nghiệm thực tế và các hoạt động có thể chứng minh kỹ năng.
- Kỹ năng người dùng khai báo cùng thông tin trình độ và thời gian kinh nghiệm nếu có bằng chứng.
- Ràng buộc về thời gian học và thời hạn đạt mục tiêu.

**Bước 3: Xây dựng lộ trình học tập**
Đối với mục tiêu nghề nghiệp, hệ thống đối chiếu vai trò mong muốn với Database Role. Sau khi xác định được vai trò tương ứng, backend truy xuất các kỹ năng mục tiêu được liên kết với vai trò đó.
Đối với mục tiêu dự án, hệ thống sử dụng các kỹ năng và công nghệ được xác định từ yêu cầu dự án làm cơ sở xác định kỹ năng mục tiêu.
Backend kết hợp thông tin kỹ năng trong hồ sơ, kinh nghiệm thực tế và lịch sử học tập để xác định trạng thái của từng kỹ năng.

Hệ thống phân biệt ba trạng thái:
- Known: Kỹ năng đã được xác định là người dùng đã biết dựa trên bằng chứng và quy tắc nghiệp vụ.
- Learning: Kỹ năng người dùng đang học hoặc đang tích lũy kinh nghiệm.
- Unknown: Chưa có đủ thông tin hoặc bằng chứng để xác định người dùng đã biết kỹ năng.

Backend sử dụng Python để kết hợp kỹ năng mục tiêu, trạng thái kỹ năng hiện tại và dữ liệu Skill Graph.
Hệ thống xác định các kỹ năng người dùng đã có, những kỹ năng cần tiếp tục học và những kỹ năng cần bổ sung để đạt được mục tiêu.
Các mối quan hệ tiên quyết, kỹ năng liên quan và kỹ năng mở rộng được sử dụng để xây dựng cấu trúc đồ thị phù hợp. Lộ trình được tạo ra nhằm định hướng người học nhưng không bắt buộc người dùng phải hoàn thành mọi kỹ năng theo một thứ tự cố định.

**Bước 4: Lưu và quản lý lộ trình**
Sau khi được tạo, lộ trình được lưu vào hệ thống để người dùng có thể xem lại và tiếp tục sử dụng trong những lần truy cập sau.
Người dùng có thể xem trạng thái của từng kỹ năng và lựa chọn kỹ năng muốn khám phá.

**Bước 5: Khám phá khóa học**
Khi người dùng chọn một kỹ năng trong lộ trình, hệ thống hiển thị các khóa học liên quan từ cơ sở dữ liệu. Các khóa học được sắp xếp theo mức độ phù hợp với kỹ năng, mục tiêu học tập, đánh giá. Người dùng sau đó được dẫn đến trang khóa học của nhà cung cấp bên ngoài để tìm hiểu thêm và đăng ký học.

**Bước 6: Ước lượng workload và đề xuất khóa học**
Khi người dùng chọn một kỹ năng trong lộ trình, hệ thống truy xuất các khóa học đã được Admin ánh xạ với kỹ năng đó.
Backend phân tích trường schedule của các khóa học để xác định thời lượng. Từ tập khóa học có thời lượng hợp lệ, hệ thống ước lượng workload đại diện cho từng kỹ năng và tổng workload của lộ trình.
Các thông tin thời lượng được đối chiếu với số giờ học khả dụng mỗi tuần và thời hạn mục tiêu của người dùng. Hệ thống ưu tiên các khóa học có thời lượng phù hợp hơn với giới hạn thời gian học tập.

**Bước 7: Hỗ trợ học tập và theo dõi tiến độ**
Trong quá trình học, người dùng có thể yêu cầu AI Tutor giải thích khái niệm, hỗ trợ lập trình, gỡ lỗi hoặc cung cấp bài tập củng cố.
Người dùng có thể cập nhật trạng thái khóa học và thực hiện bài đánh giá kỹ năng nếu có nhu cầu. Kết quả học tập được lưu trữ để hỗ trợ cập nhật hồ sơ và cá nhân hóa các lần sử dụng tiếp theo.

## 5.2. Danh sách Use Cases (Use Case List)

EduMentor AI có ba tác nhân: **Guest** (Khách), **User** (Học viên) và **Admin**.

| Use Case ID | Use Case Name | Actor | Description |
|---|---|---|---|
| UC-01 | Register and Log In | Guest | Đăng ký tài khoản và đăng nhập hệ thống. |
| UC-02 | Manage Profile | User | Xem hồ sơ và thống kê học tập, sửa thông tin cá nhân (họ tên, ngày sinh, giới tính, số điện thoại), đổi ảnh đại diện, đổi mật khẩu, quản lý kỹ năng (Đã biết, Đang học), chọn giao diện Tối/Sáng. |
| UC-03 | Submit Learning Goal | User | Nhập mục tiêu nghề nghiệp hoặc mục tiêu học tập thông qua AI Consultant. |
| UC-04 | Generate Learning Path | User | Yêu cầu hệ thống phân tích mục tiêu và tạo lộ trình học tập cá nhân hóa. |
| UC-05 | View and Manage Learning Paths | User | Xem lại, lựa chọn và quản lý các lộ trình học tập đã lưu. |
| UC-06 | Explore Skills and Courses | Guest, User | Xem danh mục khóa học (tìm, lọc cấp độ, sắp xếp); học viên xem chi tiết khóa học và khóa học gợi ý cho từng kỹ năng trong lộ trình. |
| UC-07 | Track Learning Progress | User | Lưu khóa học, tham gia khóa học, ngừng theo dõi và xem Khóa học của tôi theo 4 trạng thái. |
| UC-08 | Interact with AI Tutor | User | Đặt câu hỏi, yêu cầu giải thích, hỗ trợ. |
| UC-09 | Review a Course | User | Làm bài ôn tập 15 câu (12 trắc nghiệm, 3 tự luận) của một khóa học đang học, tạm rời và làm tiếp, nhận kết quả và nhận xét chấm tự luận. |
| UC-10 | View Review History | User | Xem kết quả đánh giá kỹ năng trong quá khứ. |
| UC-11 | Manage Skill Catalogue | Admin | Thêm, xem, cập nhật và quản lý danh mục kỹ năng. |
| UC-12 | Manage Skill Relationships | Admin | Quản lý các mối quan hệ giữa kỹ năng, bao gồm quan hệ tiên quyết và quan hệ mở rộng. |
| UC-13 | Manage Course Catalogue | Admin | Quản lý thông tin khóa học và mối liên kết giữa khóa học với kỹ năng. |
| UC-14 | Manage Learning Path Templates | Admin | Quản lý các lộ trình mẫu và cấu trúc kỹ năng được sử dụng làm dữ liệu nền. |
| UC-15 | Manage Historical Learning Data | Admin | Hỗ trợ quản lý hoặc kiểm tra dữ liệu lịch sử phục vụ hệ thống đề xuất theo quyền được cấp. |
| UC-16 | Reset Password | Guest | Yêu cầu liên kết đặt lại mật khẩu qua email và đặt mật khẩu mới. |
| UC-17 | Send Feedback | User | Gửi phản hồi về một khóa học hoặc hệ thống; khách chỉ xem thông tin liên hệ. |
| UC-18 | Manage Feedback | Admin | Xem, tìm kiếm, lọc phản hồi và trả lời người gửi qua email. |
| UC-19 | View User Learning Paths | Admin | Xem chỉ đọc lộ trình, tiến độ kỹ năng của người dùng và các mục tiêu phổ biến. |
| UC-20 | Ask Course Advisor | Guest, User | Hỏi AI tư vấn khóa học qua bong bóng hỗ trợ. |
| UC-21 | Manage Review Questions | Admin | Thêm, sửa, xóa câu hỏi trắc nghiệm của từng kỹ năng. |
| UC-22 | Review AI-Graded Essays | Admin | Xem câu tự luận AI chấm bị gắn cờ cần xem lại, chấm lại từng ý (Đạt / Không đạt); điểm và kết quả bài được tính lại. |

*Lưu ý: Danh sách trên là danh sách Use Case dự kiến. Các Use Case sẽ được xác nhận và điều chỉnh theo phạm vi triển khai thực tế của dự án.*

## 5.3. Đặc tả các Use Cases chính (Detailed Use Case Specifications)

### UC-03: Submit Learning Goal

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập vào hệ thống.
- AI Consultant có thể được truy cập.

**Main Flow:**
1. Người dùng mở AI Consultant.
2. Người dùng nhập mục tiêu nghề nghiệp hoặc mục tiêu dự án bằng ngôn ngữ tự nhiên.
3. Người dùng có thể cung cấp thêm thông tin về hồ sơ cá nhân, kinh nghiệm, kỹ năng hiện tại và ràng buộc thời gian học.
4. Hệ thống tiếp nhận yêu cầu cùng thông tin hồ sơ đã được cung cấp hoặc lưu trữ.
5. Hệ thống chuyển dữ liệu sang quy trình phân tích mục tiêu và trích xuất hồ sơ người học.

**Alternative Flow:**
- Nếu thông tin cần thiết chưa rõ ràng, hệ thống yêu cầu người dùng cung cấp thêm thông tin.
- Nếu một số trường hồ sơ chưa có dữ liệu nhưng không ảnh hưởng đến việc xử lý mục tiêu, hệ thống tiếp tục xử lý và ghi nhận các trường chưa xác định.
- Nếu yêu cầu không thuộc phạm vi hỗ trợ, hệ thống thông báo giới hạn và hướng dẫn người dùng điều chỉnh yêu cầu.

**Postconditions:**
- Yêu cầu học tập được tiếp nhận để xử lý.
- Hệ thống có dữ liệu đầu vào phục vụ AI Consultant.
- Không có lộ trình mới được xác nhận là hoàn tất chỉ dựa trên việc gửi yêu cầu.

### UC-04: Generate Learning Path

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập.
- Người dùng đã cung cấp mục tiêu học tập hợp lệ.
- Danh mục kỹ năng và các dữ liệu nền cần thiết có sẵn.

**Main Flow:**
- Người dùng yêu cầu tạo lộ trình học tập.
- AI Consultant phân tích mục tiêu và hồ sơ người học.
- Hệ thống xác định loại mục tiêu và trích xuất các thông tin liên quan, bao gồm vai trò nghề nghiệp, kỹ năng, kinh nghiệm và ràng buộc học tập.
- Đối với mục tiêu nghề nghiệp, backend đối chiếu vai trò mong muốn với Role Catalogue và truy xuất danh sách kỹ năng mục tiêu tương ứng.
- Đối với mục tiêu dự án, hệ thống xác định các kỹ năng cần thiết từ yêu cầu và đối chiếu với Skill Catalogue.
- Backend kiểm tra và ánh xạ các kỹ năng trong hồ sơ người học với Skill Catalogue.
- Hệ thống kết hợp kỹ năng khai báo, kinh nghiệm thực tế và lịch sử học tập để xác định trạng thái kỹ năng hiện tại.
- Backend sử dụng Python và Skill Graph để xác định các kỹ năng cần bổ sung, truy xuất các quan hệ kỹ năng liên quan và xây dựng Learning Graph cá nhân hóa.
- Hệ thống kiểm tra tính hợp lệ của các kỹ năng và quan hệ trong đồ thị.
- Hệ thống hiển thị lộ trình đề xuất để người dùng xem xét.
- Khi người dùng xác nhận, hệ thống lưu lộ trình và liên kết với tài khoản tương ứng.

**Alternative Flow:**
- Nếu không xác định được vai trò hoặc kỹ năng mục tiêu phù hợp, hệ thống thông báo kết quả và cho phép người dùng điều chỉnh mục tiêu.
- Nếu thông tin hồ sơ chưa đầy đủ, hệ thống có thể tiếp tục xử lý với những trường đã xác định và yêu cầu bổ sung khi cần thiết.
- Nếu kỹ năng trong hồ sơ không khớp với Skill Catalogue, hệ thống phải xử lý thông qua cơ chế đối chiếu dữ liệu trước khi sử dụng.
- Nếu không có đủ bằng chứng để xác định trạng thái một kỹ năng, hệ thống ghi nhận trạng thái Unknown thay vì tự động kết luận người dùng đã biết kỹ năng.
- Nếu kết quả phân tích chứa kỹ năng không hợp lệ hoặc cấu trúc đồ thị không hợp lệ, hệ thống phải kiểm tra và xử lý trước khi hiển thị hoặc lưu lộ trình.
- Nếu quá trình tạo lộ trình thất bại, hệ thống thông báo lỗi và cho phép người dùng thử lại.

**Postconditions:**
- Một lộ trình mới được lưu khi người dùng xác nhận và quá trình lưu thành công.
- Lộ trình được liên kết với người dùng tương ứng.
- Lộ trình thể hiện kỹ năng mục tiêu, kỹ năng hiện có và cấu trúc quan hệ giữa các kỹ năng.
- Trạng thái kỹ năng được sử dụng để hỗ trợ cá nhân hóa lộ trình.
- Lộ trình có thể được truy cập lại trong các phiên sử dụng sau.

### UC-05: View and Manage Learning Paths

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập.

**Main Flow:**
1. Người dùng mở khu vực quản lý lộ trình.
2. Hệ thống hiển thị các lộ trình thuộc tài khoản người dùng.
3. Người dùng chọn một lộ trình.
4. Hệ thống hiển thị mục tiêu, cấu trúc và các kỹ năng trong lộ trình.
5. Người dùng lựa chọn kỹ năng muốn tìm hiểu hoặc tiếp tục khám phá khóa học.

**Alternative Flow:**
- Nếu người dùng chưa có lộ trình nào, hệ thống cung cấp tùy chọn tạo lộ trình mới.
- Nếu lộ trình không còn khả dụng, hệ thống thông báo trạng thái tương ứng.

**Postconditions:**
- Người dùng có thể xem lại lộ trình đã lưu và lựa chọn nội dung muốn học.

### UC-06: Explore Skills and Courses

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập.
- Kỹ năng được lựa chọn tồn tại trong hệ thống.

**Main Flow:**
1. Người dùng mở một lộ trình.
2. Người dùng chọn một nút kỹ năng.
3. Hệ thống hiển thị thông tin của kỹ năng.
4. Hệ thống truy xuất các khóa học liên quan đến kỹ năng đó.
5. Hệ thống sắp xếp và hiển thị các khóa học theo mức độ phù hợp.
6. Người dùng xem thông tin khóa học và lựa chọn khóa học muốn tìm hiểu.
7. Hệ thống cung cấp liên kết đến trang khóa học của nhà cung cấp bên ngoài.

**Alternative Flow:**
- Nếu chưa có khóa học phù hợp, hệ thống thông báo và không hiển thị kết quả giả.
- Nếu liên kết khóa học không còn khả dụng, hệ thống thông báo khi phát hiện được tình trạng này.

**Postconditions:**
- Người dùng có thể tìm thấy các khóa học liên quan đến kỹ năng đã chọn.
- Việc truy cập hoặc đăng ký khóa học được thực hiện trên nền tảng của nhà cung cấp bên ngoài.

### UC-08: Interact with AI Tutor

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập.
- Dịch vụ AI Tutor khả dụng.

**Main Flow:**
1. Người dùng mở AI Tutor.
2. Người dùng gửi câu hỏi hoặc yêu cầu hỗ trợ học tập.
3. Hệ thống tiếp nhận nội dung và ngữ cảnh hội thoại liên quan.
4. AI Tutor tạo phản hồi phù hợp với yêu cầu.
5. Hệ thống hiển thị phản hồi cho người dùng.
6. Người dùng có thể tiếp tục hội thoại, yêu cầu giải thích thêm, hỗ trợ gỡ lỗi hoặc bài tập củng cố.

**Alternative Flow:**
- Nếu yêu cầu chưa rõ ràng, hệ thống có thể đề nghị người dùng làm rõ.
- Nếu dịch vụ AI không khả dụng, hệ thống thông báo lỗi thay vì tạo phản hồi thành công giả.
- Nếu yêu cầu nằm ngoài khả năng hỗ trợ, hệ thống giải thích giới hạn phù hợp.

**Postconditions:**
- Hội thoại được duy trì trong phiên tương ứng theo thiết kế của hệ thống.
- Người dùng nhận được hỗ trợ học tập mà không bắt buộc phải hoàn thành một kỹ năng hoặc khóa học trước đó.

### UC-09: Review a Course

**Actor:** User

**Preconditions:**
- Người dùng đã đăng nhập.
- Người dùng đã tham gia khóa học (trạng thái Đang học).
- Ngân hàng câu hỏi của khóa đủ để ráp một đề: mọi kỹ năng của khóa có câu trắc nghiệm, và đủ câu cho từng mức độ của khung đề.

**Main Flow:**
1. Người dùng mở Khóa học của tôi hoặc Chi tiết khóa học và chọn Làm bài ôn tập.
2. Hệ thống hiển thị màn Bắt đầu ôn tập: kỹ năng khóa học dạy, cấu trúc đề (15 câu: 12 trắc nghiệm, 3 tự luận; thang 10), điểm đạt từ 6/10, làm lại không giới hạn và các lần làm trước.
3. Người dùng chọn Bắt đầu ôn tập. Nếu có bài đang làm dở, hệ thống mở lại bài đó (nút Tiếp tục bài đang làm).
4. Người dùng trả lời từng câu: câu trắc nghiệm chọn 1 trong 4 lựa chọn, câu tự luận viết câu trả lời; chuyển câu trước/sau, xem bảng 15 câu đã trả lời và chưa trả lời.
5. Người dùng có thể chọn Tạm rời, làm tiếp sau; câu trả lời đã chọn được lưu lại.
6. Người dùng chọn Nộp bài. Nếu còn câu chưa trả lời, hệ thống báo số câu còn trống và nhắc rằng câu bỏ trống tính là sai.
7. Hệ thống chấm điểm: câu trắc nghiệm so với đáp án lưu sẵn; câu tự luận do AI chấm từng ý theo barem (Đạt / Chưa đạt từng ý). Hệ thống lưu kết quả và hiển thị màn Kết quả (điểm thang 10, điểm trắc nghiệm, điểm tự luận, Đạt hoặc Chưa đạt).
8. Nếu đạt, khóa học chuyển sang Hoàn thành và các kỹ năng của khóa được ghi nhận Đã biết trong hồ sơ.
9. Hệ thống gửi email kết quả cho người dùng.

**Alternative Flow:**
- Người dùng chưa tham gia khóa học: hệ thống hiển thị thông báo và nút Tham gia khóa học.
- Ngân hàng câu hỏi chưa đủ để ráp đề: hệ thống báo "Chưa có đề ôn tập cho khóa học này."
- AI chấm tự luận quá 20 giây: bài chuyển trạng thái Đang chấm, hệ thống chấm tiếp ở nền và gửi email khi có kết quả.
- AI không dùng được (lỗi, hết lượt): câu tự luận được chấm tự động theo từ khóa để người dùng vẫn có điểm.
- Câu tự luận bị gắn cờ cần xem lại: điểm tạm tính; Admin chấm lại trên trang Kết Quả - AI Chấm (UC-22), nếu điểm đổi thì người dùng nhận lại thông báo kết quả.
- Mỗi khóa học chỉ có tối đa một bài đang làm dở cho mỗi người dùng; tổng cộng tối đa 5 bài làm dở. Đủ 5 bài mà bắt đầu bài ở khóa khác: hệ thống báo "Bạn đang có 5 bài ôn tập làm dở. Hãy hoàn thành hoặc bỏ bớt một bài để bắt đầu bài mới." và liệt kê các bài dở với nút Tiếp tục / Bỏ bài (BR-35).
- Người dùng chọn Bỏ bài: bài làm dở bị xóa, không có điểm, không vào lịch sử.
- Nộp bài khi chưa đủ 2 phút kể từ lần nộp trước: hệ thống báo "Bạn vừa nộp bài, vui lòng chờ." kèm đồng hồ đếm ngược thời gian còn lại (phút:giây) và khóa nút Nộp bài tới khi hết giờ rồi tự mở lại; bài vẫn giữ nguyên để nộp lại (BR-35).

**Postconditions:**
- Kết quả được lưu vào Lịch sử ôn tập; người dùng xem lại chi tiết từng câu, lọc câu sai và mở giải thích (ẩn mặc định). Câu tự luận hiển thị kết quả từng ý của barem, lý do, câu trích làm căn cứ (tô sáng trong bài làm), nhận xét chung và đáp án mẫu.
- Việc ôn tập là tự nguyện và không chặn người dùng tiếp tục học.

## 5.4. Quy trình quản trị hệ thống (Administrative Workflow)

Admin chịu trách nhiệm quản lý các dữ liệu nền cần thiết để EduMentor AI hoạt động ổn định và tạo ra các đề xuất có ý nghĩa.

Quy trình quản trị gồm các hoạt động chính:

1. **Quản lý danh mục kỹ năng:** Thêm mới, cập nhật và kiểm tra thông tin kỹ năng.
2. **Quản lý quan hệ giữa kỹ năng:** Thiết lập, cập nhật và kiểm tra các mối quan hệ giữa những kỹ năng nhằm hỗ trợ việc xây dựng cấu trúc lộ trình.
3. **Quản lý khóa học:** Cập nhật thông tin khóa học, liên kết bên ngoài và kỹ năng liên quan.
4. **Quản lý lộ trình mẫu:** Tạo và cập nhật cấu trúc lộ trình nền phục vụ hoạt động quản lý và tham khảo.
5. **Xem lại kết quả AI chấm:** Kiểm tra các câu tự luận bị gắn cờ và chấm lại khi AI chấm chưa đúng.

Hệ thống cần kiểm tra dữ liệu trước khi lưu các thay đổi có thể ảnh hưởng đến hoạt động đề xuất. Chỉ tài khoản được cấp quyền Admin mới được phép thực hiện các thao tác quản trị dữ liệu dùng chung.

## 5.5. Quy tắc nghiệp vụ tổng quát (General Business Rules)


- **BR-01 — Quyền sở hữu dữ liệu:** Người dùng chỉ được xem và quản lý dữ liệu cá nhân thuộc phạm vi quyền của mình.
- **BR-02 — Tính hợp lệ của kỹ năng:** Các kỹ năng được lưu trong lộ trình phải được đối chiếu với danh mục kỹ năng của hệ thống.
- **BR-03 — Tính linh hoạt của lộ trình:** Lộ trình có vai trò hướng dẫn; người dùng không bắt buộc phải tuân thủ một thứ tự học cố định.
- **BR-04 — Tính tự nguyện của đánh giá:** Người dùng có thể học tập mà không cần thực hiện bài đánh giá kỹ năng.
- **BR-05 — Phạm vi khóa học:** EduMentor AI quản lý thông tin và liên kết khóa học, không trực tiếp cung cấp nội dung hoặc xử lý việc đăng ký học trên nền tảng bên ngoài.
- **BR-06 — Quyền quản trị:** Chỉ Admin được phép thay đổi dữ liệu nền dùng chung như danh mục kỹ năng, quan hệ kỹ năng, dữ liệu khóa học và lộ trình mẫu.
- **BR-07 — Kiểm soát kết quả AI:** Kết quả do AI tạo ra phải được kiểm tra theo các quy tắc của hệ thống trước khi được lưu hoặc sử dụng làm dữ liệu đầu vào cho các bước tiếp theo.
- **BR-08 — Lưu trữ dữ liệu học tập:** Dữ liệu lịch sử chỉ được sử dụng trong phạm vi mục đích đã xác định và phải tuân thủ các quy tắc về quyền truy cập dữ liệu.

# 6. YÊU CẦU CHỨC NĂNG (FUNCTIONAL REQUIREMENTS)

## 6.1. Quản lý tài khoản và hồ sơ người dùng (Account and User Profile Management)

**FR-01 — Đăng ký tài khoản**

Hệ thống phải cho phép người dùng tạo tài khoản bằng các thông tin đăng ký được yêu cầu. Hệ thống phải kiểm tra tính hợp lệ của dữ liệu và ngăn chặn việc đăng ký bằng thông tin định danh đã được sử dụng.

**FR-02 — Đăng nhập và đăng xuất**

Hệ thống phải cho phép người dùng đăng nhập bằng thông tin xác thực hợp lệ và đăng xuất khỏi phiên làm việc hiện tại. Đăng nhập sai 5 lần trong 15 phút với cùng một email thì email đó bị khóa tạm 15 phút (đăng nhập đúng thì bộ đếm về 0); hệ thống đếm như nhau cho email có và không có tài khoản để không lộ email nào đã đăng ký.

**FR-03 — Quản lý hồ sơ cá nhân**

Hệ thống phải cho phép người dùng xem hồ sơ (họ tên, email, vai trò, ngày tham gia, ảnh đại diện) và thống kê học tập (khóa đang học, khóa đã hoàn thành, kỹ năng đã biết, lộ trình đang theo đuổi). Người dùng được sửa thông tin cá nhân trên một form một cột: họ và tên (bắt buộc), ngày sinh, giới tính (Nam / Nữ), số điện thoại (10 chữ số, bắt đầu bằng 0); các trường ngoài họ tên không bắt buộc. Người dùng đổi ảnh đại diện bằng cách bấm vào ảnh để tải file lên. Email chỉ đọc, không được đổi.


**FR-04 — Quản lý kỹ năng hiện có**

Hệ thống phải cho phép người dùng thêm kỹ năng từ danh mục, đổi trạng thái (Đã biết, Đang học), xóa, hoàn tác và lưu tất cả thay đổi một lần. Các kỹ năng được lựa chọn phải được đối chiếu với danh mục kỹ năng của hệ thống. Khi người dùng tham gia khóa học, kỹ năng của khóa được thêm ở trạng thái Đang học nếu chưa Đã biết; khi đạt bài ôn tập, kỹ năng chuyển sang Đã biết.

## 6.2. Phân tích mục tiêu và xây dựng lộ trình học tập (Goal Analysis and Learning Path Generation)

**FR-05 — Tiếp nhận mục tiêu học tập**

Hệ thống phải cung cấp giao diện AI Consultant để người dùng nhập mục tiêu nghề nghiệp hoặc mục tiêu dự án bằng ngôn ngữ tự nhiên.

Hệ thống phải hỗ trợ tiếp nhận thông tin hồ sơ liên quan, bao gồm vị trí công việc hiện tại, cấp độ nghề nghiệp, kinh nghiệm thực tế, kỹ năng hiện có, chứng chỉ và ràng buộc thời gian học tập.

**FR-06 — Phân tích mục tiêu và xác định kỹ năng**

Hệ thống phải phân tích yêu cầu của người dùng để xác định loại mục tiêu, chẳng hạn mục tiêu nghề nghiệp hoặc mục tiêu dự án.

Đối với mục tiêu nghề nghiệp, hệ thống phải xác định vai trò nghề nghiệp mong muốn. Đối với mục tiêu dự án, hệ thống phải xác định các yêu cầu và kỹ năng liên quan đến dự án.

**FR-06A — Trích xuất hồ sơ người học**

Hệ thống phải sử dụng AI Consultant để trích xuất thông tin hồ sơ có cấu trúc từ nội dung người dùng cung cấp, bao gồm:
- Thông tin nghề nghiệp và cấp độ hiện tại.
- Lĩnh vực hoạt động và miền kỹ thuật.
- Kỹ năng, trình độ và thời gian kinh nghiệm nếu có bằng chứng.
- Chứng chỉ chuyên môn.
- Kinh nghiệm và hoạt động thực tế liên quan đến kỹ năng.

Thông tin chưa được người dùng cung cấp hoặc chưa đủ bằng chứng phải được ghi nhận là chưa xác định, không được tự ý suy đoán.

**FR-06B — Đối chiếu vai trò nghề nghiệp và kỹ năng mục tiêu**

Đối với mục tiêu nghề nghiệp, hệ thống phải đối chiếu vai trò được trích xuất với Role Catalogue.

Sau khi xác định được vai trò tương ứng, hệ thống phải truy xuất danh sách kỹ năng mục tiêu được liên kết với vai trò đó.

Đối với mục tiêu dự án, hệ thống phải đối chiếu các kỹ năng và công nghệ được xác định từ yêu cầu với Skill Catalogue trước khi sử dụng.

**FR-06C — Kiểm tra và xác thực đầu ra AI**

Hệ thống phải kiểm tra cấu trúc, kiểu dữ liệu và tính hợp lệ của đầu ra AI trước khi sử dụng.

Các kỹ năng và vai trò được trích xuất phải được đối chiếu với danh mục dữ liệu tương ứng. Các thông tin chưa xác định phải được giữ ở trạng thái chưa xác định thay vì tự động gán giá trị.

**FR-07 — Làm rõ yêu cầu chưa đầy đủ**

Khi mục tiêu hoặc thông tin người học chưa đủ rõ ràng để tạo ra một lộ trình phù hợp, hệ thống phải cho phép yêu cầu người dùng cung cấp thêm thông tin hoặc điều chỉnh yêu cầu.

Đối với các trường thông tin không bắt buộc, hệ thống có thể tiếp tục xử lý với dữ liệu hiện có và ghi nhận các trường chưa xác định.

**FR-08 — Tạo lộ trình học tập cá nhân hóa**

Hệ thống phải tạo lộ trình học tập dựa trên các yếu tố phù hợp với phạm vi dự án, bao gồm:
- Mục tiêu học tập của người dùng.
- Vai trò và kỹ năng mục tiêu đã được xác định.
- Hồ sơ kỹ năng hiện tại của người dùng.
- Kinh nghiệm thực tế và lịch sử học tập.
- Trạng thái kỹ năng hiện tại.
- Danh mục kỹ năng và mối quan hệ giữa các kỹ năng.
- Dữ liệu lộ trình học tập trong quá khứ, nếu được sử dụng.
- Lộ trình phải thể hiện các kỹ năng liên quan đến mục tiêu và cấu trúc quan hệ giữa chúng.

**FR-09 — Lưu trữ lộ trình học tập**

Hệ thống phải cho phép lưu lộ trình được tạo thành công và liên kết lộ trình với tài khoản người dùng tương ứng.

**FR-10 — Xem và quản lý lộ trình đã lưu**

Hệ thống phải cho phép người dùng xem danh sách lộ trình của mình, lựa chọn một lộ trình và xem thông tin chi tiết của lộ trình đó. Trong chi tiết lộ trình, mỗi kỹ năng trên đồ thị thể hiện trạng thái của người dùng bằng màu nền (Đã biết / Đang học / Chưa học, theo hồ sơ kỹ năng) và vai trò bằng viền (Mục tiêu / Mở rộng), kèm chú thích màu. Kỹ năng Đã biết / Đang học có huy hiệu Ôn tập: bấm vào thấy các khóa đã tham gia có thể ôn tập cho kỹ năng đó, điểm lần trước và nút Ôn tập; vào ôn tập từ huy hiệu thì màn ôn tập có nút quay lại lộ trình.

**FR-11 — Hỗ trợ khám phá lộ trình linh hoạt**

Hệ thống phải cho phép người dùng lựa chọn và khám phá các kỹ năng trong lộ trình mà không bắt buộc phải hoàn thành tất cả kỹ năng trước đó. Các mối quan hệ giữa kỹ năng đóng vai trò hướng dẫn quá trình học tập.

## 6.3. Quản lý kỹ năng và đề xuất khóa học (Skill Exploration and Course Recommendation)

**FR-12 — Hiển thị thông tin kỹ năng**

Khi người dùng lựa chọn một kỹ năng trong lộ trình, hệ thống phải hiển thị tên kỹ năng, trạng thái hiện tại của người dùng và các mối quan hệ liên quan đã được lưu trong hệ thống.

**FR-13 — Truy xuất khóa học theo kỹ năng**

Hệ thống phải truy xuất các khóa học có liên quan đến kỹ năng được người dùng lựa chọn từ cơ sở dữ liệu khóa học.

Việc truy xuất phải dựa trên quan hệ Course–Skill Mapping được Admin quản lý.

**FR-13A — Danh mục khóa học**

Hệ thống phải hiển thị danh mục khóa học cho cả Khách và Học viên, hỗ trợ tìm theo từ khóa, lọc theo cấp độ (Cơ bản, Trung cấp, Nâng cao) và sắp xếp theo điểm đánh giá hoặc số lượt đánh giá.

Khi không có kết quả, hệ thống hiển thị "Không tìm thấy khóa học phù hợp."

**FR-14 — Ưu tiên và xếp hạng khóa học theo thời lượng**

Hệ thống phải phân tích thời lượng các khóa học được truy xuất theo kỹ năng đang được lựa chọn.

Các khóa học có thời lượng hợp lệ phải được xem xét cùng với thời gian học khả dụng và thời hạn mục tiêu của người dùng để xác định mức độ phù hợp về thời gian.

Hệ thống ưu tiên các khóa học có thời lượng ngắn hơn và phù hợp hơn với ràng buộc học tập của người dùng.

**FR-14A — Ước lượng workload cho kỹ năng**

Hệ thống phải tổng hợp thời lượng của các khóa học hợp lệ được ánh xạ với từng kỹ năng và tính workload đại diện bằng giá trị trung vị (Median).

Nếu không có khóa học nào có thời lượng hợp lệ, workload của kỹ năng phải được ghi nhận là chưa xác định.

**FR-14B — Ước lượng tổng workload của lộ trình**

Hệ thống phải hỗ trợ ước lượng tổng workload của lộ trình bằng cách tổng hợp workload của các kỹ năng trong lộ trình.

Nếu tồn tại ít nhất một kỹ năng chưa xác định được workload, hệ thống phải ghi nhận tổng workload của lộ trình là chưa xác định, đồng thời vẫn cung cấp các giá trị workload của từng kỹ năng đã có dữ liệu.

**FR-14C — Đối chiếu với ràng buộc thời gian học tập**

Hệ thống phải sử dụng thông tin thời gian học khả dụng và thời hạn mục tiêu của người dùng để hỗ trợ đánh giá mức độ phù hợp về thời gian của các khóa học và lộ trình.

Khi không đủ dữ liệu về thời lượng khóa học hoặc ràng buộc thời gian, hệ thống không được tự động kết luận về khả năng hoàn thành mục tiêu.

**FR-15 — Hiển thị thông tin khóa học**

Hệ thống phải cung cấp các thông tin khóa học hiện có, bao gồm tên khóa học, nhà cung cấp, mô tả, thời lượng hoặc lịch học nếu có, liên kết truy cập và các thông tin bổ sung nếu được lưu trữ.

**FR-16 — Truy cập khóa học bên ngoài**

Hệ thống phải cung cấp liên kết để người dùng truy cập trang khóa học bên ngoài. Việc đăng ký, thanh toán và truy cập nội dung khóa học được thực hiện riêng trên nền tảng đó.

## 6.4. Theo dõi tiến độ học tập (Learning Progress Tracking)

### FR-17 — Lưu khóa học để xem lại

Hệ thống phải cho phép người dùng lưu các khóa học quan tâm để truy cập lại trong tương lai và tham gia khóa học thông qua hộp thoại xác nhận.

Khi người dùng xác nhận tham gia, hệ thống phải:
- Ghi nhận trạng thái khóa học là `Đang học`.
- Mở liên kết đến trang khóa học trên nền tảng bên ngoài.

### FR-18 — Cập nhật trạng thái học tập

Hệ thống phải hiển thị danh sách **Khóa học của tôi** với bốn trạng thái:
- `Đã lưu` (Saved).
- `Đang học` (In Progress).
- `Đã hoàn thành` (Completed).
- `Đã bỏ` (Abandoned).

Người dùng được phép ngừng theo dõi hoặc bỏ lưu khóa học theo các quy tắc chuyển đổi trạng thái đã được xác định.

Trạng thái `Đã hoàn thành` chỉ được ghi nhận khi người dùng đạt yêu cầu bài ôn tập của khóa học. Hệ thống không cho phép người dùng tự đặt thủ công trạng thái này và không được xem việc mở liên kết đến nền tảng bên ngoài là bằng chứng hoàn thành khóa học.

### FR-19 — Xem lịch sử học tập

Hệ thống phải cho phép người dùng xem các thông tin và hoạt động học tập đã được ghi nhận trong tài khoản cá nhân.

Lịch sử học tập phải được sử dụng như một trong những nguồn dữ liệu đầu vào hỗ trợ hệ thống xác định trạng thái kỹ năng hiện tại của người dùng.

### FR-58 — Tổng hợp bằng chứng và xác định trạng thái kỹ năng

Hệ thống phải tổng hợp và đánh giá các bằng chứng liên quan để xác định trạng thái kỹ năng hiện tại của người dùng, bao gồm:

- Kỹ năng do người dùng khai báo trong hồ sơ cá nhân.
- Trình độ kỹ năng và thời gian kinh nghiệm thực tế (nếu có).
- Kinh nghiệm làm việc hoặc hoạt động thực tế có liên quan đến kỹ năng.
- Lịch sử tham gia và hoàn thành khóa học.
- Kết quả bài ôn tập hoặc đánh giá kỹ năng (nếu có).

Hệ thống phải phân loại kỹ năng thành ba trạng thái:

- `known`: Kỹ năng đã được xác định là người dùng đã có kiến thức hoặc năng lực tương ứng dựa trên các bằng chứng và quy tắc nghiệp vụ.
- `learning`: Kỹ năng người dùng đang trong quá trình học tập hoặc tích lũy kinh nghiệm.
- `unknown`: Chưa có đủ bằng chứng để xác định người dùng đã biết hoặc đang học kỹ năng đó.

**Nguyên tắc xác định trạng thái:**

1. Việc chỉ khai báo tên kỹ năng không đủ để kết luận người dùng đã thành thạo kỹ năng đó.
2. Trạng thái kỹ năng phải được xác định dựa trên việc tổng hợp các bằng chứng liên quan, không phụ thuộc vào một nguồn dữ liệu duy nhất.
3. Thông tin về trình độ, thời gian kinh nghiệm và kết quả đánh giá chỉ được sử dụng khi có dữ liệu tương ứng.
4. Thông tin thiếu, không rõ ràng hoặc chưa được xác minh không được tự động chuyển thành trạng thái `known`.
5. Toàn bộ quy tắc tổng hợp bằng chứng và phân loại trạng thái kỹ năng phải được xử lý thống nhất tại backend nhằm đảm bảo tính nhất quán trong toàn hệ thống.

## 6.5. Trợ lý học tập AI (AI Tutor)

**FR-20 — Hỗ trợ hội thoại học tập**

Hệ thống phải cung cấp AI Tutor cho phép người dùng gửi câu hỏi và nhận phản hồi liên quan đến nội dung học tập.

**FR-21 — Duy trì ngữ cảnh hội thoại**

Hệ thống phải duy trì ngữ cảnh cần thiết trong một phiên hội thoại để AI Tutor có thể sử dụng các trao đổi trước đó khi trả lời câu hỏi tiếp theo.

**FR-22 — Giải thích kiến thức và hỗ trợ lập trình**

AI Tutor phải hỗ trợ giải thích khái niệm, làm rõ nội dung khó hiểu, phân tích đoạn mã và hỗ trợ xác định nguyên nhân lỗi lập trình khi phù hợp.

**FR-23 — Tạo bài tập củng cố**

Hệ thống phải cho phép AI Tutor tạo bài tập củng cố liên quan đến chủ đề vừa được thảo luận nhằm giúp người dùng luyện tập kiến thức.

## 6.6. Ôn tập theo khóa học và lịch sử ôn tập (Course Review and Review History)

**FR-24 — Tạo bài ôn tập theo khóa học**

Hệ thống phải cho phép người dùng làm bài ôn tập cho một khóa học đang học. Mỗi bài gồm 15 câu lấy từ ngân hàng câu hỏi của các kỹ năng khóa học dạy: 6 câu trắc nghiệm mức Nhận biết, 6 câu trắc nghiệm mức Thông hiểu, 2 câu tự luận mức Dễ và 1 câu tự luận mức Nâng cao. Câu trắc nghiệm chia đều giữa các kỹ năng (mỗi kỹ năng ít nhất 1 câu); 3 câu tự luận ưu tiên 3 kỹ năng khác nhau. Hệ thống ưu tiên câu gắn với tài liệu tri thức liên quan (RAG) và tránh câu của lần làm trước, kể cả phiên bản đã sửa của câu đó. Người dùng được làm lại không giới hạn; mỗi khóa có tối đa một bài đang làm dở và tổng cộng tối đa 5 bài làm dở (BR-35).

**FR-25 — Dạng câu hỏi**

Hệ thống hỗ trợ hai dạng câu hỏi:

- **Trắc nghiệm** một đáp án đúng, đúng 4 lựa chọn, kèm phần giải thích.
- **Tự luận** trả lời ngắn (có thể viết bằng lời hoặc code), kèm barem gồm 2–5 ý, mỗi ý có số điểm (tổng 10), và đáp án mẫu.

Câu hỏi yêu cầu chạy code để chấm nằm ngoài phạm vi.


**FR-26 — Chấm điểm**

Điểm bài tính trên thang 10: mỗi câu trắc nghiệm 0,5 điểm, câu tự luận Dễ 1 điểm, câu tự luận Nâng cao 2 điểm. Câu bỏ trống được 0 điểm.

- **Trắc nghiệm:** so sánh lựa chọn của người dùng với đáp án lưu trữ (không dùng AI).
- **Tự luận:** AI chấm **từng ý của barem** theo nghĩa, mỗi ý chỉ Đạt (trọn điểm ý) hoặc Chưa đạt (0). Điểm do hệ thống cộng từ kết quả từng ý, không lấy điểm do AI tự đưa ra. Ý chấm Đạt phải có câu trích có thật trong bài làm làm căn cứ. Khi AI không dùng được, hệ thống chấm theo từ khóa để người dùng vẫn có điểm. Khi điểm AI lệch xa cách chấm từ khóa sau khi chấm lại, câu được đánh dấu "đang xem lại", điểm tạm tính cho tới khi Admin xem lại (FR-57).

Bài đạt khi điểm từ 6/10 trở lên; ngưỡng này là cấu hình của hệ thống và giao diện phải lấy từ API, không ghi cứng.

**FR-27 — Cung cấp kết quả và phản hồi**

Sau khi nộp bài, hệ thống phải hiển thị điểm (thang 10), điểm trắc nghiệm, điểm tự luận, kết quả Đạt hoặc Chưa đạt, cho phép xem đáp án và làm lại. Với câu tự luận, hệ thống hiển thị kết quả và lý do từng ý của barem, câu trích làm căn cứ được tô sáng trong bài làm, nhận xét chung, đáp án mẫu, và cho biết câu được chấm bởi AI hay chấm tự động theo từ khóa. Nếu chấm quá 20 giây, bài hiển thị trạng thái Đang chấm và cập nhật khi có kết quả. Câu đã được giáo viên chấm lại hiển thị nhãn "Giáo viên đã xem lại". Hệ thống gửi email kết quả cho người dùng.

**FR-28 — Lưu và xem lịch sử ôn tập**

Hệ thống phải lưu kết quả của các bài ôn tập đã nộp, liên kết với người dùng và khóa học. Lịch sử ôn tập cho phép lọc theo khóa học và kết quả, phân trang, xem chi tiết từng câu, lọc câu sai; phần giải thích ẩn mặc định, có nút Xem giải thích từng câu và Hiện tất cả giải thích.

**FR-29 — Lưu bài ôn tập làm dở**

Hệ thống phải lưu câu trả lời của bài đang làm khi người dùng chọn Tạm rời, làm tiếp sau, và mở lại đúng bài đó khi người dùng quay lại. Hồ sơ người dùng hiển thị các lần ôn tập gần đây. Người dùng có thể Bỏ bài làm dở: bài bị xóa hẳn, không có điểm, không vào lịch sử, không gọi AI chấm. Khi đã có 5 bài làm dở, người dùng phải nộp hoặc bỏ bớt một bài mới bắt đầu được bài ở khóa khác; mở lại bài dở đã có vẫn được.

## 6.7. Quản trị dữ liệu hệ thống (System Data Administration)

**FR-30 — Quản lý danh mục kỹ năng**

Hệ thống phải cho phép Admin thêm, xem, tìm kiếm và xóa các bản ghi kỹ năng dùng chung. Tên kỹ năng không được trùng; không được xóa kỹ năng đang được khóa học, lộ trình hoặc câu hỏi sử dụng.

**FR-31 — Quản lý mối quan hệ giữa các kỹ năng**

Hệ thống phải cho phép Admin bấm một kỹ năng để mở sơ đồ quan hệ (cột Học trước và Mở ra), tạo, đổi loại và xóa quan hệ. Không cho phép quan hệ trùng hoặc tự liên kết.

**FR-32 — Quản lý danh mục khóa học**

Hệ thống phải cho phép Admin thêm, xem, cập nhật và xóa thông tin khóa học theo quyền được cấp.

**FR-33 — Quản lý liên kết giữa khóa học và kỹ năng**

Hệ thống phải cho phép Admin quản lý mối liên kết giữa các khóa học và những kỹ năng tương ứng để phục vụ việc truy xuất và đề xuất khóa học.

**FR-34 — Quản lý lộ trình học tập mẫu**

Hệ thống phải cho phép Admin quản lý các lộ trình mẫu và cấu trúc kỹ năng nền được sử dụng cho mục đích tham khảo hoặc hỗ trợ hoạt động đề xuất.

**FR-35 — Kiểm tra dữ liệu lịch sử**

Hệ thống phải hỗ trợ các chức năng quản lý dữ liệu lịch sử cần thiết cho hệ thống đề xuất, bao gồm kiểm tra tính hợp lệ của dữ liệu và xử lý các bản ghi không hợp lệ theo quyền được cấp.

## 6.8. Quản lý dữ liệu lịch sử và hỗ trợ hệ thống đề xuất (Historical Data and Recommendation Support)

**FR-36 — Lưu trữ lộ trình được tạo**

Khi lộ trình học tập được tạo thành công, hệ thống phải lưu thông tin lộ trình và cấu trúc kỹ năng tương ứng để phục vụ việc truy cập lại và hỗ trợ phân tích dữ liệu lịch sử.

**FR-37 — Cung cấp dữ liệu cho hệ thống đề xuất**

Hệ thống phải cung cấp dữ liệu kỹ năng, khóa học và lộ trình lịch sử hợp lệ cho thành phần đề xuất theo phạm vi dữ liệu được phép sử dụng.

**FR-38 — Kiểm tra tính hợp lệ của kết quả AI**

Trước khi lưu hoặc sử dụng kết quả do AI tạo ra, hệ thống phải kiểm tra kết quả theo các quy tắc nghiệp vụ liên quan, bao gồm tính hợp lệ của kỹ năng và cấu trúc dữ liệu đầu ra.

**FR-39 — Hỗ trợ cập nhật dữ liệu phục vụ đề xuất**

Hệ thống phải hỗ trợ việc bổ sung dữ liệu lộ trình mới được tạo thành công vào tập dữ liệu lịch sử. Việc sử dụng dữ liệu mới để cập nhật mô hình hoặc điều chỉnh thuật toán đề xuất phải tuân theo quy trình cập nhật được xác định trong thiết kế hệ thống.

## 6.9. Kiểm soát truy cập và bảo vệ dữ liệu (Access Control and Data Protection)

**FR-40 — Phân quyền theo vai trò**

Hệ thống phải phân biệt ba vai trò: Khách (chưa đăng nhập), User và Admin. Khách chỉ dùng các chức năng công khai; User dùng các chức năng học tập trên dữ liệu của chính mình; chỉ Admin được thực hiện các thao tác quản trị. Trang quản trị có liên kết "Về trang học viên".

**FR-41 — Bảo vệ dữ liệu cá nhân**

Hệ thống phải kiểm tra quyền truy cập trước khi cho phép xem hoặc thay đổi hồ sơ, lộ trình cá nhân, tiến độ học tập, phiên hội thoại và lịch sử đánh giá.

**FR-42 — Kiểm tra dữ liệu đầu vào**

Hệ thống phải xác thực dữ liệu đầu vào của các chức năng theo những quy tắc tương ứng trước khi xử lý hoặc lưu trữ.

**FR-43 — Thông báo lỗi nghiệp vụ**

Khi một thao tác không thể hoàn thành do dữ liệu không hợp lệ, không đủ dữ liệu hoặc dịch vụ phụ thuộc không khả dụng, hệ thống phải cung cấp thông báo phù hợp và không được thông báo thành công khi thao tác thực tế thất bại.

**FR-44 — Quản lý Access Token**

Sau khi xác thực người dùng thành công, hệ thống phải cấp Access Token để cho phép người dùng truy cập các tài nguyên được bảo vệ theo quyền hạn của tài khoản. Hệ thống phải xác thực token và kiểm tra các thông tin phân quyền cần thiết khi xử lý những yêu cầu cần đăng nhập. Token hết hạn, không hợp lệ hoặc bị thu hồi phải bị từ chối.

**FR-45 — Quản lý Refresh Token**

Hệ thống phải cung cấp cơ chế sử dụng Refresh Token để cấp Access Token mới mà không yêu cầu người dùng đăng nhập lại mỗi khi Access Token hết hạn. Hệ thống phải xác thực Refresh Token và từ chối token đã hết hạn, không hợp lệ hoặc bị thu hồi.

**FR-46 — Làm mới Token và kết thúc phiên đăng nhập**

Hệ thống phải hỗ trợ làm mới token và vô hiệu hóa Refresh Token hoặc phiên đăng nhập tương ứng khi người dùng đăng xuất. Nếu triển khai cơ chế xoay vòng Refresh Token (Refresh Token Rotation), Refresh Token đã sử dụng thành công phải không thể tiếp tục được sử dụng; hệ thống phải xử lý trường hợp token cũ bị sử dụng lại theo chính sách bảo mật của phiên đăng nhập.

## 6.10. Mật khẩu và giao diện (Password and Appearance)

**FR-47 — Quên và đặt lại mật khẩu**

Khách nhập email để nhận liên kết đặt lại mật khẩu. Hệ thống luôn hiển thị thông báo chung "đã gửi" để không lộ email nào đã đăng ký. Liên kết có thời hạn và chỉ dùng một lần; liên kết hết hạn hiển thị màn "Liên kết hết hiệu lực" với nút gửi yêu cầu mới.

**FR-48 — Đổi mật khẩu**

Người dùng đã đăng nhập đổi mật khẩu bằng cách nhập mật khẩu hiện tại, mật khẩu mới và xác nhận. Quy tắc mật khẩu hiển thị ngay trên form và áp dụng giống nhau cho đăng ký, đặt lại và đổi mật khẩu.

**FR-49 — Giao diện Tối/Sáng**

Người dùng chọn giao diện Tối hoặc Sáng ở trang Hồ sơ; lựa chọn được lưu trên trình duyệt.

## 6.11. Liên hệ và phản hồi (Contact and Feedback)

**FR-50 — Gửi phản hồi**

Người dùng đã đăng nhập gửi phản hồi về một khóa học hoặc về hệ thống EduMentor AI. Form gồm: đối tượng phản hồi, khóa học (khi chọn khóa học), loại phản hồi và nội dung tối đa 1000 ký tự. Hệ thống tự gắn tài khoản đang đăng nhập, không yêu cầu nhập họ tên hay email. Nội dung rỗng bị từ chối với thông báo "Nhập nội dung phản hồi."

Loại phản hồi về khóa học: Nội dung bài giảng, Thông tin khóa học sai, Đường dẫn không mở được, Khác. Loại phản hồi về hệ thống: Lỗi hệ thống, Gợi ý lộ trình chưa phù hợp, Giao diện và trải nghiệm, Khác.

**FR-51 — Thông tin liên hệ**

Trang Liên hệ hiển thị thông tin liên hệ của khóa học đã chọn (người đăng hoặc giảng viên, email, số điện thoại) và thông tin hỗ trợ của EduMentor AI. Khách xem được thông tin liên hệ nhưng form gửi phản hồi bị khóa, kèm nút Đăng nhập.

**FR-52 — Quản trị phản hồi**

Admin xem danh sách phản hồi với thẻ số liệu (tổng, về khóa học, về hệ thống), tab theo đối tượng, tìm theo nội dung, người gửi hoặc khóa học, lọc theo loại và khoảng thời gian, sắp xếp mới nhất trước, và ngăn chi tiết. Admin trả lời người gửi qua email. Phiên bản này không có trạng thái xử lý phản hồi.

## 6.12. Quản trị lộ trình người dùng và câu hỏi ôn tập (User Paths and Question Bank)

**FR-53 — Xem lộ trình của người dùng**

Admin xem chỉ đọc danh sách người dùng cùng số lộ trình, các mục tiêu lộ trình phổ biến, và chi tiết lộ trình của từng người dùng (mục tiêu, nguồn mẫu hoặc tự tạo, trạng thái, số kỹ năng đã biết trên tổng, đồ thị chỉ xem). Admin không được chỉnh sửa lộ trình thay người dùng.

**FR-54 — Quản lý ngân hàng câu hỏi**

Admin quản lý câu hỏi trắc nghiệm và tự luận cho từng kỹ năng: nội dung, 4 lựa chọn và đáp án đúng (trắc nghiệm), barem và đáp án mẫu (tự luận), giải thích. Sửa câu đã có người làm sẽ tạo phiên bản mới, bài làm cũ vẫn giữ phiên bản cũ. Câu do AI soạn vào ngân hàng ở trạng thái Chờ duyệt và chỉ được đưa vào đề sau khi Admin duyệt. Bài ôn tập của một khóa chỉ sẵn sàng khi ngân hàng đủ câu để ráp đề (FR-24).

**FR-57 — Xem lại kết quả AI chấm (Kết Quả - AI Chấm)**

Admin xem danh sách câu tự luận do AI chấm cần xem lại, lọc theo trạng thái (chưa xem / đã xem), lý do và khóa học. Lý do gắn cờ: điểm AI lệch xa cách chấm từ khóa sau khi chấm lại; điểm cả bài sát ngưỡng đạt (±0,5); bài làm có câu ra lệnh cho AI; ý chấm Đạt nhưng thiếu câu trích; AI lỗi nên chấm theo từ khóa. Với mỗi câu, Admin thấy đề, barem, bài làm, kết quả và lý do AI từng ý, rồi chọn lại Đạt / Không đạt cho từng ý. Hệ thống tính lại điểm câu, điểm bài và kết quả Đạt / Chưa đạt trong một giao dịch, ghi lại người xem, thời điểm, kết quả trước và sau vào nhật ký chấm. Nếu kết quả bài đổi, hệ thống hỏi xác nhận trước khi lưu. Bài chuyển thành Đạt thì khóa học thành Hoàn thành và kỹ năng thành Đã biết; bài chuyển thành Chưa đạt thì **không kéo lùi** tiến độ đã ghi nhận. Khi điểm đổi, người học nhận lại thông báo kết quả (email nếu bài chuyển thành Đạt).

## 6.13. Bong bóng hỗ trợ (Support Bubble)

**FR-55 — Bong bóng hỗ trợ**

Hệ thống hiển thị bong bóng hỗ trợ ở góc phải dưới cho Khách và Học viên, gồm liên kết GitHub, Zalo, trang Liên hệ và AI tư vấn khóa học. Bong bóng không hiển thị ở trang AI tư vấn lộ trình, AI Tutor, màn làm bài ôn tập và trang quản trị.

**FR-56 — AI tư vấn khóa học**

AI tư vấn khóa học trả lời câu hỏi ngắn về việc chọn khóa học trong danh mục. Với học viên, câu trả lời dựa thêm vào kỹ năng hiện có; Khách và Học viên có câu chào khác nhau. AI chỉ được gợi ý khóa học có trong danh mục.

# 7. YÊU CẦU PHI CHỨC NĂNG (NON-FUNCTIONAL REQUIREMENTS)

## 7.1. Hiệu năng hệ thống (System Performance)

**NFR-01 — Thời gian phản hồi của hệ thống**

Đối với các thao tác thông thường như xem hồ sơ, truy xuất lộ trình đã lưu, xem thông tin kỹ năng và truy xuất danh sách khóa học, hệ thống nên đạt thời gian phản hồi không quá 2 giây trong điều kiện thử nghiệm thông thường.

**NFR-02 — Thời gian xử lý tác vụ AI**

Các chức năng sử dụng AI, bao gồm phân tích mục tiêu, tạo lộ trình, hội thoại với AI Tutor và tạo bài đánh giá, phải cung cấp trạng thái xử lý phù hợp trong thời gian chờ.

Mục tiêu ban đầu là hoàn thành phần lớn yêu cầu AI trong vòng 15 giây, không bao gồm trường hợp dịch vụ bên ngoài gặp sự cố hoặc yêu cầu có độ phức tạp cao. Thời gian thực tế phải được đo lường trong quá trình kiểm thử.

**NFR-03 — Hiệu quả truy xuất dữ liệu**

Hệ thống phải sử dụng các phương pháp truy xuất dữ liệu phù hợp để hạn chế thời gian chờ khi tìm kiếm kỹ năng, khóa học và lộ trình đã lưu. Các truy vấn thường xuyên sử dụng cần được xem xét tối ưu hóa khi cần thiết.

## 7.2. Bảo mật và kiểm soát truy cập (Security and Access Control)

**NFR-04 — Bảo mật xác thực**

Thông tin xác thực của người dùng phải được bảo vệ bằng các phương pháp phù hợp. Mật khẩu không được lưu dưới dạng văn bản thuần (plaintext) mà phải được lưu dưới dạng băm an toàn. Hệ thống giới hạn số lần thử để chống dò mật khẩu và gửi thư hàng loạt: đăng nhập sai 5 lần / 15 phút mỗi email, 30 lần thử đăng nhập / 15 phút mỗi địa chỉ IP, 5 lần đăng ký / giờ mỗi IP, quên mật khẩu 3 lần / 15 phút mỗi email và 10 lần / giờ mỗi IP, đặt lại mật khẩu 10 lần / 15 phút mỗi IP. Vượt giới hạn trả mã 429 kèm thời gian chờ (Retry-After).

**NFR-05 — Phân quyền truy cập**

Hệ thống phải kiểm tra quyền truy cập ở phía máy chủ đối với các chức năng và tài nguyên được bảo vệ. Việc ẩn giao diện quản trị ở phía frontend không được xem là biện pháp phân quyền duy nhất.

**NFR-06 — Cô lập dữ liệu người dùng**

Người dùng không được phép truy cập hoặc sửa đổi dữ liệu cá nhân của người dùng khác thông qua việc thay đổi ID, tham số yêu cầu hoặc các phương thức truy cập khác.

**NFR-07 — Bảo vệ dữ liệu truyền tải**

Các kết nối qua mạng công cộng trong môi trường triển khai phải sử dụng HTTPS để bảo vệ dữ liệu truyền tải giữa client và server.

**NFR-08 — Bảo vệ thông tin nhạy cảm**

Các thông tin như mật khẩu, khóa API, token xác thực và thông tin cấu hình nhạy cảm không được ghi trực tiếp vào mã nguồn công khai hoặc log ứng dụng không được bảo vệ.

## 7.3. Độ tin cậy và xử lý lỗi (Reliability and Error Handling)

**NFR-09 — Xử lý lỗi có kiểm soát**

Khi xảy ra lỗi từ cơ sở dữ liệu, mô hình AI hoặc dịch vụ bên ngoài, hệ thống phải xử lý lỗi có kiểm soát và trả về thông báo phù hợp. Thông báo lỗi không được làm lộ thông tin nội bộ như thông tin xác thực, cấu trúc nhạy cảm của cơ sở dữ liệu hoặc stack trace cho người dùng cuối.

**NFR-10 — Tính nhất quán của dữ liệu**

Các thao tác ghi dữ liệu quan trọng, bao gồm lưu lộ trình, cập nhật tiến độ và lưu kết quả đánh giá, phải bảo đảm dữ liệu được lưu ở trạng thái nhất quán. Nếu thao tác thất bại, hệ thống không được ghi nhận kết quả thành công khi dữ liệu chưa được lưu hợp lệ.

**NFR-11 — Khả năng phục hồi khi dịch vụ AI gặp sự cố**

Nếu dịch vụ AI không khả dụng hoặc vượt quá thời gian chờ cho phép, hệ thống phải thông báo trạng thái phù hợp và cho phép người dùng thử lại khi điều kiện cho phép. Sự cố của dịch vụ AI không được làm mất các dữ liệu đã lưu thành công trước đó.

**NFR-12 — Tính toàn vẹn của dữ liệu**

Hệ thống phải áp dụng các ràng buộc phù hợp ở tầng cơ sở dữ liệu để hạn chế bản ghi trùng lặp không mong muốn, khóa ngoại không hợp lệ và các mối quan hệ dữ liệu không nhất quán.

## 7.4. Tính dễ sử dụng và trải nghiệm người dùng (Usability and User Experience)

**NFR-13 — Giao diện nhất quán**

Giao diện phải có bố cục, cách trình bày thông tin và cách sử dụng thành phần giao diện nhất quán giữa các chức năng chính.

**NFR-14 — Dễ hiểu đối với người học**

Các thông tin về lộ trình, kỹ năng, khóa học và kết quả đánh giá phải được trình bày rõ ràng để người dùng có thể hiểu và sử dụng mà không cần kiến thức kỹ thuật chuyên sâu.

**NFR-15 — Phản hồi trạng thái thao tác**

Đối với các thao tác mất thời gian xử lý, hệ thống phải hiển thị trạng thái phù hợp như đang tải, đang xử lý, thành công hoặc thất bại. Người dùng cần được thông báo khi hệ thống chưa hoàn tất yêu cầu.

**NFR-16 — Tính linh hoạt trong học tập**

Giao diện không được tạo ra các rào cản không cần thiết buộc người dùng phải tuân thủ một thứ tự học cố định. Người dùng phải có khả năng chuyển đổi giữa các kỹ năng và chức năng được phép truy cập.

## 7.5. Khả năng tương thích (Compatibility)

**NFR-17 — Tương thích trình duyệt**

Hệ thống phải hỗ trợ các phiên bản ổn định hiện hành của những trình duyệt phổ biến được lựa chọn trong phạm vi kiểm thử, bao gồm Google Chrome và Microsoft Edge.

**NFR-18 — Thiết kế giao diện đáp ứng**

Giao diện phải có khả năng thích ứng với các kích thước màn hình máy tính và thiết bị di động ở mức phù hợp với phạm vi prototype. Các chức năng chính không được bị che khuất hoặc trở nên không thể sử dụng do thay đổi kích thước màn hình.

**NFR-19 — Tương thích tích hợp dịch vụ**

Các thành phần frontend, backend, cơ sở dữ liệu và dịch vụ AI phải trao đổi dữ liệu theo các giao diện và định dạng đã xác định. Khi thay đổi một thành phần, các thành phần liên quan phải được kiểm tra để hạn chế lỗi tích hợp.

## 7.6. Khả năng bảo trì và mở rộng (Maintainability and Extensibility)

**NFR-20 — Phân tách thành phần hệ thống**

Mã nguồn phải được tổ chức thành các thành phần có trách nhiệm rõ ràng, hạn chế sự phụ thuộc không cần thiết giữa quản lý người dùng, quản lý kỹ năng, đề xuất khóa học và các chức năng AI.

**NFR-21 — Khả năng mở rộng danh mục kỹ năng**

Việc bổ sung kỹ năng hoặc mối quan hệ giữa các kỹ năng phải được thực hiện thông qua cơ chế quản lý dữ liệu phù hợp, không yêu cầu sửa đổi mã nguồn cho từng kỹ năng mới trong các trường hợp thông thường.

**NFR-22 — Khả năng mở rộng danh mục khóa học**

Hệ thống phải cho phép bổ sung khóa học và nhà cung cấp mới thông qua việc cập nhật dữ liệu và các thành phần tích hợp cần thiết, hạn chế việc phụ thuộc vào các giá trị được mã hóa cố định trong chương trình.

**NFR-23 — Khả năng thay đổi mô hình AI**

Thiết kế hệ thống nên hạn chế sự phụ thuộc trực tiếp của nghiệp vụ vào một mô hình AI cụ thể. Việc thay thế mô hình hoặc chuyển đổi giữa mô hình chạy cục bộ và dịch vụ API nên được thực hiện thông qua một lớp tích hợp phù hợp khi khả thi.

**NFR-24 — Khả năng kiểm thử**

Các thành phần nghiệp vụ quan trọng, bao gồm xác thực dữ liệu đầu vào, xây dựng lộ trình, xếp hạng khóa học và đánh giá câu trả lời, phải được tổ chức theo cách hỗ trợ kiểm thử độc lập.

## 7.7. Chất lượng và tính nhất quán của kết quả AI (AI Output Quality and Consistency)

**NFR-25 — Tính hợp lệ của kết quả AI**

Kết quả AI được sử dụng trong các quy trình nghiệp vụ phải tuân thủ định dạng đầu ra đã xác định. Các kết quả không hợp lệ phải được phát hiện và xử lý trước khi sử dụng hoặc lưu trữ.

**NFR-26 — Tính phù hợp của kỹ năng được đề xuất**

Các kỹ năng được trích xuất từ mục tiêu người dùng phải có liên quan đến yêu cầu và khớp với các kỹ năng hợp lệ trong danh mục. Chất lượng của chức năng này phải được đánh giá bằng tập dữ liệu kiểm thử độc lập.

**NFR-27 — Chất lượng xếp hạng khóa học**

Các khóa học được xếp hạng phải có mức độ liên quan hợp lý với kỹ năng được lựa chọn. Chất lượng đề xuất phải được đánh giá bằng các chỉ số phù hợp, chẳng hạn như Precision@K hoặc NDCG@K khi có dữ liệu đánh giá đủ tin cậy.

**NFR-28 — Tính nhất quán của phản hồi AI Tutor**

AI Tutor nên cung cấp phản hồi phù hợp với ngữ cảnh hội thoại và chủ đề học tập. Các nội dung không chắc chắn hoặc không thể xác minh cần được xử lý thận trọng, đặc biệt khi đưa ra kết luận về tính đúng sai của mã nguồn hoặc câu trả lời.

**NFR-29 — Tính minh bạch của kết quả đánh giá**

Kết quả đánh giá kỹ năng phải có phản hồi phù hợp với câu trả lời và tiêu chí đánh giá. Hệ thống không được khẳng định một câu trả lời là chính xác chỉ dựa trên việc mô hình AI tạo ra nhận xét khẳng định.

## 7.8. Quyền riêng tư và quản lý dữ liệu (Privacy and Data Management)

**NFR-30 — Giới hạn sử dụng dữ liệu**

Dữ liệu cá nhân và dữ liệu học tập chỉ được truy cập, lưu trữ và sử dụng trong phạm vi cần thiết cho các chức năng đã xác định và theo quyền được cấp.

**NFR-31 — Kiểm soát dữ liệu gửi đến dịch vụ AI**

Trước khi gửi dữ liệu đến dịch vụ AI bên ngoài, hệ thống phải xác định dữ liệu cần thiết cho yêu cầu và hạn chế truyền các thông tin cá nhân không cần thiết.

**NFR-32 — Chất lượng dữ liệu lịch sử**

Dữ liệu lịch sử được sử dụng cho hệ thống đề xuất là dữ liệu giả lập. Các bản ghi thiếu thông tin quan trọng, sai cấu trúc hoặc không đáp ứng tiêu chí sử dụng phải được xử lý trước khi đưa vào quy trình huấn luyện hoặc đánh giá mô hình..

**NFR-33 — Khả năng truy vết dữ liệu**

Hệ thống nên lưu các thông tin cần thiết để xác định nguồn gốc và thời điểm ghi nhận của dữ liệu lộ trình được sử dụng trong hệ thống đề xuất, nhằm hỗ trợ kiểm tra chất lượng và xử lý dữ liệu khi cần thiết.

## 7.9. Khả năng triển khai và giới hạn tài nguyên (Deployment and Resource Constraints)

**NFR-34 — Khả năng triển khai prototype**

Hệ thống phải có hướng dẫn cấu hình và triển khai đủ để các thành viên dự án có thể thiết lập môi trường chạy thử theo quy trình thống nhất.

**NFR-35 — Quản lý tài nguyên AI**

Các mô hình AI và dịch vụ phụ thuộc phải được lựa chọn phù hợp với tài nguyên phần cứng, ngân sách và giới hạn triển khai của dự án. Những tác vụ tốn tài nguyên như huấn luyện hoặc tinh chỉnh mô hình nên được tách khỏi quá trình phục vụ yêu cầu thông thường khi cần thiết.

**NFR-36 — Khả năng giám sát và chẩn đoán**

Hệ thống nên ghi nhận các thông tin vận hành cần thiết như lỗi xử lý, thời gian phản hồi và trạng thái gọi dịch vụ AI, đồng thời tránh ghi lại dữ liệu nhạy cảm không cần thiết.

**NFR-37 — Lưu trữ và truyền tải Token an toàn**

Access Token và Refresh Token phải được lưu trữ và truyền tải bằng các cơ chế phù hợp với vai trò bảo mật của từng loại token. Token không được để lộ trong log ứng dụng, URL hoặc các kênh không cần thiết khác. Refresh Token phải được bảo vệ chặt chẽ hơn vì nó có thể được sử dụng để cấp Access Token mới.

**NFR-38 — Thời hạn và thu hồi Token**

Hệ thống xác thực phải hỗ trợ thời hạn sử dụng token và cơ chế thu hồi Refresh Token. Thời hạn của token phải có khả năng cấu hình phù hợp với yêu cầu bảo mật của môi trường triển khai. Hệ thống phải ngăn Refresh Token đã hết hạn hoặc bị thu hồi được sử dụng để làm mới phiên đăng nhập.

**NFR-39 — Hạn chế nguy cơ đánh cắp và tái sử dụng Token**

Hệ thống nên triển khai các biện pháp phù hợp để giảm nguy cơ đánh cắp và tái sử dụng token trái phép, bao gồm lưu trữ Refresh Token an toàn, sử dụng HTTPS trong môi trường triển khai và áp dụng cơ chế xoay vòng Refresh Token hoặc biện pháp phát hiện việc tái sử dụng token tương đương khi được hỗ trợ.


# 8. ĐỀ XUẤT GIẢI PHÁP AI VÀ HỆ THỐNG GỢI Ý

## 8.1. Tổng quan giải pháp

EduMentor AI sử dụng mô hình ngôn ngữ lớn (LLM) kết hợp với các thành phần xử lý nghiệp vụ bằng Python, đồ thị kỹ năng (Skill Graph) và hệ thống gợi ý khóa học (Recommendation System) để xây dựng lộ trình học tập cá nhân hóa.

Kiến trúc AI và hệ thống gợi ý được chia thành ba giai đoạn chính:

- **Giai đoạn 1 – Learner Profile Extraction:** Phân tích yêu cầu của người dùng, xác định ý định học tập, trích xuất thông tin hồ sơ, kinh nghiệm thực tế, kỹ năng hiện có và mục tiêu cần đạt.
- **Giai đoạn 2 – Personalized Learning Graph:** Kết hợp mục tiêu, hồ sơ kỹ năng và lịch sử học tập để xác định trạng thái kỹ năng hiện tại, sau đó sử dụng Skill Graph để xây dựng đồ thị học tập cá nhân hóa.
- **Giai đoạn 3 – Time-based Course Recommendation:** Phân tích thời lượng khóa học, ước lượng khối lượng học tập và đối chiếu với giới hạn thời gian của người dùng để ưu tiên các khóa học phù hợp.

Trong kiến trúc này, LLM đảm nhiệm nhiệm vụ hiểu ngôn ngữ tự nhiên và trích xuất thông tin có cấu trúc. Các phép đối chiếu dữ liệu, xác định trạng thái kỹ năng, kiểm tra quan hệ và tính toán workload được thực hiện bằng Python nhằm đảm bảo tính nhất quán và khả năng kiểm soát nghiệp vụ.

---

## 8.2. AI Consultant – Phân tích mục tiêu và trích xuất hồ sơ người học

### 8.2.1. Mô hình đề xuất

Dự án sử dụng Qwen3-1.7B kết hợp phương pháp fine-tuning QLoRA để xây dựng AI Consultant chuyên xử lý thông tin hồ sơ người học và mục tiêu học tập.

Khác với phương pháp chỉ trích xuất danh sách kỹ năng từ câu mô tả mục tiêu, mô hình được thiết kế để phân tích nhiều khía cạnh của người học, bao gồm:

- Ý định và loại mục tiêu học tập.
- Vai trò nghề nghiệp hiện tại và vai trò nghề nghiệp mong muốn.
- Cấp độ nghề nghiệp và kinh nghiệm làm việc.
- Lĩnh vực hoạt động và các miền kỹ thuật liên quan.
- Kỹ năng hiện có, trình độ khai báo và thời gian kinh nghiệm.
- Chứng chỉ chuyên môn.
- Kinh nghiệm thực tế có thể liên quan đến các kỹ năng.
- Ràng buộc về thời gian học và thời hạn đạt mục tiêu.

### 8.2.2. Đầu vào của AI Consultant

AI Consultant tiếp nhận hai nhóm dữ liệu chính:

**1. Original Query**

Là nội dung mục tiêu hoặc yêu cầu được người dùng diễn đạt bằng ngôn ngữ tự nhiên. Nội dung này cung cấp ngữ cảnh để mô hình xác định ý định và trích xuất thông tin.

**2. Learner Input**

Là thông tin hồ sơ có cấu trúc mà người dùng đã cung cấp hoặc được hệ thống lưu trữ, bao gồm:

- `current_job_title`: Vị trí công việc hiện tại.
- `career_level`: Cấp độ nghề nghiệp.
- `relevant_it_work_experience`: Kinh nghiệm làm việc liên quan.
- `industry`: Lĩnh vực hoạt động.
- `technical_domains`: Các miền kỹ thuật quan tâm hoặc có kinh nghiệm.
- `skill_profiles`: Danh sách kỹ năng và thông tin liên quan.
- `certifications`: Các chứng chỉ đã đạt được.
- `learning_constraints`: Các giới hạn về thời gian và thời hạn học tập.

Dữ liệu hồ sơ có thể được kết hợp từ thông tin người dùng nhập, hồ sơ đã lưu và lịch sử học tập trong hệ thống.

### 8.2.3. Phân tích ý định và mục tiêu

Mô hình phân tích nội dung yêu cầu để xác định loại mục tiêu mà người dùng muốn đạt được, chẳng hạn như mục tiêu nghề nghiệp (Career Goal) hoặc mục tiêu dự án (Project Goal).

Đối với mục tiêu nghề nghiệp:

1. Mô hình trích xuất tên vai trò nghề nghiệp mà người dùng mong muốn.
2. Hệ thống đối chiếu tên vai trò với danh mục vai trò (Role Catalogue).
3. Sau khi xác định được vai trò tương ứng, hệ thống truy xuất danh sách kỹ năng mục tiêu gắn với vai trò đó.
4. Danh sách kỹ năng mục tiêu được sử dụng làm đầu vào cho quá trình xây dựng Learning Graph.

Đối với mục tiêu dự án:

1. Mô hình phân tích yêu cầu và xác định các kỹ năng hoặc công nghệ cần thiết để thực hiện dự án.
2. Hệ thống đối chiếu kết quả với danh mục kỹ năng hiện có.
3. Các kỹ năng hợp lệ được sử dụng làm kỹ năng mục tiêu cho Learning Graph.

Tên vai trò hoặc kỹ năng chưa xác định được phải được xử lý thông qua bước đối chiếu dữ liệu, không được tự động xem là một thực thể hợp lệ trong hệ thống.

### 8.2.4. Trích xuất hồ sơ và kinh nghiệm thực tế

Mô hình không chỉ trích xuất kỹ năng được người dùng trực tiếp khai báo mà còn có thể nhận diện những kỹ năng có bằng chứng từ bối cảnh thực tế.

Ví dụ, khi người dùng mô tả công việc hỗ trợ IT Helpdesk, đặt lại mật khẩu và xử lý sự cố máy in, mô hình có thể nhận diện kỹ năng IT Troubleshooting từ các hoạt động được mô tả.

Tuy nhiên, hệ thống cần phân biệt:

- Kỹ năng được người dùng khai báo trực tiếp.
- Kỹ năng được suy ra từ kinh nghiệm hoặc hoạt động thực tế.
- Kinh nghiệm thực tế được mô tả nhưng chưa đủ cơ sở để kết luận về trình độ thành thạo.

Mỗi kỹ năng được trích xuất cần có thông tin nguồn bằng chứng (Evidence Type) phù hợp. Thời gian kinh nghiệm hoặc trình độ chưa được xác định phải được để trống thay vì tự suy đoán.

### 8.2.5. Đầu ra của AI Consultant

Đầu ra của mô hình là hồ sơ người học có cấu trúc, bao gồm:

- `goal`: Loại mục tiêu, vai trò mục tiêu và công nghệ hoặc kỹ năng mục tiêu.
- `career_background`: Thông tin nghề nghiệp và lĩnh vực hoạt động.
- `skill_profiles`: Danh sách kỹ năng, trình độ khai báo, thời gian kinh nghiệm và nguồn bằng chứng.
- `practical_experience`: Các hoạt động hoặc kinh nghiệm thực tế cùng kỹ năng liên quan.
- `learning_constraints`: Thời gian học khả dụng và thời hạn mục tiêu.
- `status`: Trạng thái xử lý yêu cầu.
- `clarification_required`: Các thông tin cần người dùng làm rõ.
- `unknown_fields`: Các trường thông tin chưa có dữ liệu.

Backend phải kiểm tra cấu trúc đầu ra, kiểu dữ liệu và các giá trị hợp lệ trước khi sử dụng kết quả cho những bước xử lý tiếp theo.

---

## 8.3. Personalized Learning Graph – Đồ thị học tập cá nhân hóa

### 8.3.1. Đánh giá trạng thái kỹ năng hiện tại

Sau khi nhận được hồ sơ người học, hệ thống sử dụng Python để kết hợp thông tin kỹ năng khai báo, kinh nghiệm thực tế và lịch sử học tập nhằm xác định trạng thái của từng kỹ năng.

Hệ thống phân biệt ba trạng thái:

- **Unknown:** Chưa có đủ bằng chứng để xác định người học đã biết hoặc đang học kỹ năng.
- **Learning:** Người học đang tiếp cận hoặc tích lũy kinh nghiệm với kỹ năng nhưng chưa được hệ thống xác định là đã biết.
- **Known:** Người học đã có đủ bằng chứng theo quy tắc nghiệp vụ để được ghi nhận là đã biết kỹ năng.

Nguồn thông tin được sử dụng có thể bao gồm:

1. Kỹ năng người dùng khai báo trong hồ sơ.
2. Thời gian kinh nghiệm thực tế liên quan đến kỹ năng.
3. Trạng thái các khóa học trong lịch sử học tập.
4. Kết quả ôn tập hoặc đánh giá kỹ năng nếu có.

Việc phân loại cần dựa trên bằng chứng và quy tắc nghiệp vụ thống nhất. Chỉ việc đề cập tên một kỹ năng không đủ để kết luận người dùng đã thành thạo kỹ năng đó.

Ví dụ minh họa:

- Người dùng có khoảng 6 tháng kinh nghiệm với một kỹ năng: có thể được phân loại là Learning.
- Người dùng có khoảng 2 năm kinh nghiệm với kỹ năng đó: có thể được phân loại là Known nếu đáp ứng quy tắc phân loại đã xác định.

Các mốc thời gian trên là ví dụ minh họa. Ngưỡng phân loại chính thức cần được xác định và kiểm thử riêng, không nên để mô hình tự quyết định tùy ý.

### 8.3.2. Xác định điểm xuất phát và điểm đích

Learning Graph được xây dựng dựa trên sự kết hợp giữa trạng thái kỹ năng hiện tại và kỹ năng mục tiêu.

- **Starting Skills:** Các kỹ năng người học đã có hoặc đang học, được xác định từ hồ sơ và lịch sử học tập.
- **Target Skills:** Các kỹ năng cần đạt được để đáp ứng mục tiêu nghề nghiệp hoặc mục tiêu dự án.

Đối với mục tiêu nghề nghiệp, Target Skills được xác định thông qua vai trò nghề nghiệp đã được ánh xạ với Role Catalogue.

Đối với mục tiêu dự án, Target Skills được xác định từ các yêu cầu và công nghệ cần thiết để thực hiện dự án.

### 8.3.3. Xây dựng Learning Graph bằng Python

Backend sử dụng Python để xây dựng đồ thị học tập dựa trên:

- Starting Skills của người học.
- Target Skills của mục tiêu.
- Skill Catalogue.
- Skill Relations.
- Các quy tắc xử lý và kiểm tra quan hệ kỹ năng.

Quá trình xây dựng đồ thị bao gồm:

1. Chuẩn hóa và đối chiếu kỹ năng trong hồ sơ người học với Skill Catalogue.
2. Xác định trạng thái từng kỹ năng.
3. Xác định tập kỹ năng mục tiêu.
4. Truy xuất các quan hệ tiên quyết và quan hệ mở rộng cần thiết từ Skill Graph.
5. Loại bỏ các kỹ năng đã được xác định là Known khỏi phần kỹ năng cần bổ sung, theo quy tắc nghiệp vụ.
6. Kết hợp các kỹ năng hiện có, kỹ năng đang học và kỹ năng mục tiêu để xây dựng đồ thị cá nhân hóa.
7. Kiểm tra tính hợp lệ của các nút và cạnh trước khi trả kết quả.

Các thành phần xử lý đồ thị được thực hiện bằng Python nhằm đảm bảo các quan hệ được sử dụng đúng theo dữ liệu đã quản lý trong hệ thống.

Learning Graph đóng vai trò định hướng quá trình học tập. Người dùng vẫn có quyền lựa chọn và khám phá các kỹ năng theo nhu cầu, không bị bắt buộc phải hoàn thành mọi kỹ năng theo một thứ tự cố định.

---

## 8.4. Time-based Course Recommendation – Hệ thống gợi ý khóa học theo thời gian

### 8.4.1. Nguyên tắc đề xuất

Hệ thống gợi ý khóa học sử dụng dữ liệu thời lượng khóa học và ràng buộc thời gian của người học để ưu tiên các khóa học có khối lượng học tập phù hợp.

Thay vì chỉ dựa trên độ tương đồng ngữ nghĩa hoặc cấp độ khóa học, hệ thống chú trọng đến khả năng người học có thể dành thời gian để hoàn thành nội dung được đề xuất.

Các thông tin đầu vào chính gồm:

- Danh sách khóa học được ánh xạ với kỹ năng đang chọn.
- Thông tin lịch học hoặc thời lượng khóa học (`schedule`).
- Số giờ học khả dụng mỗi tuần của người dùng.
- Thời hạn hoàn thành mục tiêu, nếu người dùng cung cấp.

Việc lọc khóa học ứng viên vẫn dựa trên quan hệ Course–Skill Mapping do Admin quản lý. Hệ thống không sử dụng thời lượng để thay thế điều kiện khóa học phải liên quan đến kỹ năng được chọn.

### 8.4.2. Phân tích thời lượng khóa học

Hệ thống chuyển đổi thông tin `schedule` của từng khóa học thành dữ liệu thời lượng có cấu trúc.

Các định dạng được hỗ trợ gồm:

**Định dạng 1: Tổng giờ và tốc độ học**

Ví dụ:

`10 hours to complete (3 weeks at 3 hours a week)`

Trong đó:

- Tổng thời lượng: 10 giờ.
- Thời gian dự kiến: 3 tuần.
- Tốc độ học: 3 giờ mỗi tuần.

Công thức:

`TotalHours = TotalHoursFromSchedule`

**Định dạng 2: Số tháng và số giờ học mỗi tuần**

Ví dụ:

`2 months (at 10 hours a week)`

Số tuần được quy đổi theo hệ số trung bình 4,345 tuần/tháng:

`Weeks = Months × 4.345`

Tổng thời lượng ước tính:

`TotalHours = Weeks × HoursPerWeek`

Hay:

`TotalHours = Months × 4.345 × HoursPerWeek`

**Định dạng 3: Chỉ có tổng thời lượng**

Ví dụ:

`13 hours to complete`

Khi đó:

`TotalHours = 13`

Nếu dữ liệu không tồn tại, có giá trị không hợp lệ hoặc không khớp với định dạng được hỗ trợ, hệ thống ghi nhận thời lượng là chưa xác định (`Unknown`).

### 8.4.3. Ước lượng workload cho từng kỹ năng

Một kỹ năng có thể liên kết với nhiều khóa học có thời lượng khác nhau. Để có một giá trị đại diện cho khối lượng học tập của kỹ năng, hệ thống sử dụng trung vị (Median) của các thời lượng khóa học hợp lệ.

Gọi:

- `C_s`: Tập khóa học được ánh xạ với kỹ năng `s`.
- `D_c`: Tổng thời lượng của khóa học `c`.
- `V_s`: Tập thời lượng hợp lệ của các khóa học thuộc `C_s`.

Trong đó:

`V_s = {D_c | c ∈ C_s, D_c > 0 và D_c đã xác định}`

Workload ước tính của kỹ năng:

`EstimatedSkillHours(s) = Median(V_s)`

Nếu không có khóa học nào có thời lượng hợp lệ:

`EstimatedSkillHours(s) = Unknown`

Việc sử dụng Median giúp hạn chế ảnh hưởng của những khóa học có thời lượng quá lớn hoặc quá nhỏ so với phần còn lại của tập khóa học.

### 8.4.4. Ước lượng tổng workload của Learning Path

Sau khi ước lượng thời lượng cho từng kỹ năng trong Learning Graph, hệ thống tính tổng khối lượng học tập dự kiến.

Gọi:

- `S`: Tập kỹ năng thuộc Learning Path.
- `H_s`: Workload ước tính của kỹ năng `s`.

Tổng workload:

`EstimatedPathHours = Σ H_s, với mọi s ∈ S`

Tổng thời lượng chỉ được xác định khi tất cả kỹ năng trong Learning Path đều có workload hợp lệ.

Nếu tồn tại ít nhất một kỹ năng chưa có đủ dữ liệu thời lượng:

`EstimatedPathHours = Unknown`

Hệ thống vẫn có thể trả về workload của từng kỹ năng riêng lẻ để người dùng nhận biết những phần đã có dữ liệu và những phần chưa thể ước lượng.

### 8.4.5. Đối chiếu với ràng buộc thời gian của người học

Hệ thống sử dụng `learning_constraints` trong hồ sơ người học để xác định khả năng dành thời gian cho việc học.

Thông tin cần xem xét bao gồm:

- Số giờ học khả dụng trong một tuần.
- Loại thời hạn mục tiêu.
- Ngày hoàn thành mục tiêu hoặc khoảng thời gian dự kiến, nếu có.

Đối với thời hạn cố định, thời gian học khả dụng được xác định từ khoảng thời gian còn lại đến ngày mục tiêu.

Gọi:

- `A`: Số giờ học khả dụng mỗi tuần.
- `W`: Số tuần còn lại đến thời hạn.
- `B`: Tổng ngân sách thời gian học khả dụng.

Công thức:

`B = A × W`

Giá trị `B` có thể được sử dụng để đối chiếu với tổng workload dự kiến của Learning Path:

`TimeFeasibility = EstimatedPathHours ≤ B`

Nếu tổng workload chưa xác định hoặc người dùng chưa cung cấp đủ thông tin về thời gian, hệ thống không được tự động kết luận rằng mục tiêu có thể hoặc không thể hoàn thành.

### 8.4.6. Ưu tiên và sắp xếp khóa học

Sau khi lọc các khóa học theo kỹ năng đang được lựa chọn, hệ thống sử dụng thông tin thời lượng để ưu tiên các khóa học có khối lượng học tập phù hợp với ràng buộc của người dùng.

Nguyên tắc xử lý:

1. Chỉ xem xét các khóa học hợp lệ được ánh xạ với kỹ năng.
2. Phân tích thời lượng của từng khóa học.
3. Ưu tiên các khóa học có thời lượng ngắn hơn khi các khóa học cùng đáp ứng yêu cầu về kỹ năng.
4. Đối chiếu thời lượng với số giờ học khả dụng và thời hạn mục tiêu khi có đủ dữ liệu.
5. Xử lý riêng các khóa học không xác định được thời lượng, không tự gán giá trị ước lượng khi thiếu căn cứ.

Cần phân biệt thời lượng của một khóa học cụ thể với workload đại diện của kỹ năng. `EstimatedSkillHours` được tính từ trung vị thời lượng của các khóa học thuộc kỹ năng, không phải thời lượng thực tế của mọi khóa học trong danh sách.

Việc lựa chọn thứ tự ưu tiên cuối cùng phải tuân theo quy tắc xếp hạng được triển khai và kiểm thử trong hệ thống.


# 9. QUY TẮC NGHIỆP VỤ VÀ HÀNH VI AI (BUSINESS RULES AND AI BEHAVIOR)

## 9.1. Quy tắc xử lý mục tiêu người dùng (User Goal Processing Rules)

**BR-01 — Mục tiêu phải được phân tích trước khi tạo lộ trình**

Hệ thống phải phân tích mục tiêu của người dùng trước khi tạo lộ trình. Kết quả phân tích phải xác định được loại mục tiêu và các thông tin cần thiết để tiếp tục xử lý.

**BR-02 — Phân loại mục tiêu**

Hệ thống phải xác định loại mục tiêu của người dùng, bao gồm mục tiêu nghề nghiệp hoặc mục tiêu dự án.

Cách xử lý kỹ năng mục tiêu phải phù hợp với loại mục tiêu đã xác định.

**BR-03 — Ánh xạ vai trò nghề nghiệp**

Đối với mục tiêu nghề nghiệp, vai trò được trích xuất phải được đối chiếu với Role Catalogue.

Chỉ những vai trò được xác định hợp lệ mới được sử dụng để truy xuất các kỹ năng mục tiêu từ dữ liệu vai trò.

**BR-04 — Kỹ năng được đề xuất phải thuộc danh mục hợp lệ**

Các kỹ năng do AI xác định phải được đối chiếu với Skill Catalogue. Nếu AI trả về tên kỹ năng không tồn tại hoặc không xác định được bản ghi tương ứng, hệ thống phải xử lý kết quả trước khi tiếp tục xây dựng lộ trình.

**BR-05 — Không tự động chấp nhận kết quả AI**

Kết quả do AI tạo ra không được mặc nhiên xem là dữ liệu hợp lệ.

Hệ thống phải kiểm tra định dạng, kiểu dữ liệu, thực thể được ánh xạ và các điều kiện nghiệp vụ liên quan trước khi lưu hoặc sử dụng kết quả.

**BR-06 — Không tự suy đoán thông tin người học**

Nếu người dùng không cung cấp trình độ, thời gian kinh nghiệm hoặc thông tin nghề nghiệp cụ thể, hệ thống phải ghi nhận trường đó là chưa xác định.

Việc người dùng đề cập một kỹ năng không đồng nghĩa với việc họ đã có trình độ hoặc kinh nghiệm cụ thể đối với kỹ năng đó.

**BR-07 — Phân biệt bằng chứng trực tiếp và bằng chứng suy luận**

Hệ thống phải phân biệt kỹ năng người dùng trực tiếp khai báo với kỹ năng được suy ra từ bối cảnh hoặc kinh nghiệm thực tế.

Các kỹ năng được suy ra phải có thông tin về nguồn bằng chứng để hỗ trợ kiểm tra và xử lý tiếp theo.

**BR-08 — Làm rõ mục tiêu chưa đủ thông tin**

Nếu yêu cầu của người dùng quá chung chung hoặc chưa đủ thông tin để xác định mục tiêu phù hợp, hệ thống nên yêu cầu làm rõ thay vì tự ý đưa ra những giả định quan trọng không có cơ sở.

## 9.2. Quy tắc xây dựng lộ trình học tập (Learning Path Generation Rules)

### BR-09 — Lộ trình phải phù hợp với mục tiêu

Các kỹ năng trong lộ trình phải có liên quan đến mục tiêu đã cung cấp. Hệ thống cần hạn chế việc đưa vào các kỹ năng không cần thiết hoặc không có mối liên hệ hợp lý với mục tiêu.

### BR-10 — Xác định điểm xuất phát từ hồ sơ người học

Hệ thống phải sử dụng hồ sơ kỹ năng, kinh nghiệm thực tế và lịch sử học tập để xác định trạng thái kỹ năng hiện tại.

Các trạng thái được hỗ trợ gồm:

- `known`: Đã biết.
- `learning`: Đang học.
- `unknown`: Chưa xác định.

### BR-11 — Không mặc định kỹ năng được khai báo là kỹ năng đã thành thạo

Việc người dùng khai báo tên kỹ năng không đủ để kết luận họ đã thành thạo kỹ năng đó.

Hệ thống phải xem xét thông tin trình độ, thời gian kinh nghiệm, hoạt động thực tế và các bằng chứng liên quan trước khi xác định trạng thái kỹ năng.

### BR-12 — Xác định kỹ năng mục tiêu theo loại mục tiêu

- Đối với mục tiêu nghề nghiệp, hệ thống phải sử dụng vai trò đã ánh xạ với Role Catalogue để xác định kỹ năng mục tiêu.
- Đối với mục tiêu dự án, hệ thống phải xác định các kỹ năng cần thiết từ yêu cầu dự án và đối chiếu với Skill Catalogue.

### BR-13 — Sử dụng quan hệ giữa các kỹ năng

Hệ thống phải sử dụng dữ liệu quan hệ giữa các kỹ năng để hỗ trợ xác định cấu trúc lộ trình.

Các quan hệ tiên quyết phải được phân biệt với những quan hệ khác, chẳng hạn kỹ năng liên quan hoặc kỹ năng mở rộng.

### BR-14 — Không mặc định mọi quan hệ đều là tiên quyết

Chỉ những quan hệ được xác định rõ là quan hệ tiên quyết mới được sử dụng để biểu thị rằng một kỹ năng nền tảng nên được học trước kỹ năng khác.

Các quan hệ khác không được tự động diễn giải thành điều kiện bắt buộc.

### BR-15 — Cá nhân hóa dựa trên trạng thái kỹ năng

Hệ thống phải xem xét trạng thái kỹ năng hiện tại để hạn chế việc đưa những kỹ năng đã được xác định là `Known` vào phần kỹ năng cần bổ sung.

- Các kỹ năng `Learning` được giữ lại để người dùng có thể tiếp tục học.
- Những kỹ năng `Unknown` được xem xét dựa trên mức độ liên quan đến mục tiêu và bằng chứng hiện có.

### BR-16 — Kiểm tra tính hợp lệ của cấu trúc lộ trình

Lộ trình phải tham chiếu đến các kỹ năng hợp lệ và các mối quan hệ được hệ thống hỗ trợ.

Hệ thống cần phát hiện các cấu trúc không hợp lệ, bao gồm vòng lặp trong quan hệ tiên quyết nếu loại quan hệ này được thiết kế theo hướng không có chu trình.

### BR-17 — Lộ trình không phải là trình tự học bắt buộc

Lộ trình được tạo ra nhằm định hướng quá trình học tập. Người dùng có quyền lựa chọn kỹ năng muốn khám phá mà không bắt buộc phải hoàn thành tất cả kỹ năng trước đó.

### BR-18 — Không mặc định mọi lộ trình được tạo đều là lộ trình thành công

Việc tạo lộ trình thành công về mặt kỹ thuật không đồng nghĩa với việc người học đã hoàn thành lộ trình hoặc đạt được mục tiêu nghề nghiệp.

---

## 9.3. Quy tắc đề xuất và xếp hạng khóa học (Course Recommendation Rules)

### BR-19 — Khóa học phải được ánh xạ với kỹ năng được lựa chọn

Hệ thống chỉ được xem xét các khóa học đã được Admin ánh xạ với kỹ năng người dùng đang lựa chọn thông qua Course–Skill Mapping.

### BR-20 — Thời lượng khóa học phải được phân tích trước khi sử dụng

Trường `schedule` của khóa học phải được kiểm tra và chuyển đổi thành dữ liệu thời lượng có cấu trúc trước khi sử dụng trong quá trình ước lượng workload hoặc xếp hạng.

### BR-21 — Không tự gán thời lượng cho khóa học thiếu dữ liệu

Nếu `schedule` không tồn tại, không hợp lệ hoặc không thuộc định dạng được hỗ trợ, hệ thống phải ghi nhận thời lượng là chưa xác định.

Không được tự động gán thời lượng mặc định khi không có căn cứ.

### BR-22 — Ước lượng workload kỹ năng bằng Median

Workload đại diện của mỗi kỹ năng phải được tính bằng trung vị (Median) của tổng thời lượng các khóa học hợp lệ được ánh xạ với kỹ năng đó.

Các khóa học không có thời lượng hợp lệ không được đưa vào tập dữ liệu tính Median.

### BR-23 — Tính tổng workload của lộ trình

Tổng workload của lộ trình được tính bằng tổng workload của các kỹ năng thuộc lộ trình.

- Mỗi kỹ năng chỉ được tính một lần.
- Nếu ít nhất một kỹ năng không có workload hợp lệ, tổng workload của lộ trình phải được ghi nhận là chưa xác định.

### BR-24 — Ưu tiên khóa học theo ràng buộc thời gian

Hệ thống phải sử dụng thời gian học khả dụng và thời hạn mục tiêu của người dùng để hỗ trợ sắp xếp thứ tự ưu tiên các khóa học.

Các khóa học có thời lượng ngắn hơn và phù hợp hơn với giới hạn thời gian học tập được ưu tiên.

### BR-25 — Phân biệt thời lượng khóa học và workload kỹ năng

Tổng thời lượng của một khóa học cụ thể và workload đại diện của kỹ năng là hai giá trị khác nhau.

Hệ thống không được sử dụng workload trung vị của kỹ năng thay thế cho thời lượng thực tế của một khóa học cụ thể khi đánh giá khóa học đó.

### BR-26 — Không kết luận khi thiếu dữ liệu thời gian

Nếu người dùng chưa cung cấp đủ thông tin về thời gian học hoặc khóa học chưa có dữ liệu thời lượng, hệ thống không được tự động kết luận rằng người dùng có thể hoặc không thể hoàn thành mục tiêu trong thời hạn đã đặt ra.

### BR-27 — Không sử dụng điểm đánh giá kỹ năng làm điều kiện xếp hạng

Điểm số từ các bài đánh giá kỹ năng không được sử dụng để quyết định thứ hạng khóa học.

Bài đánh giá có mục đích cung cấp phản hồi về quá trình học tập, không phải cơ chế hạn chế quyền tiếp cận nội dung học.

### BR-28 — Xử lý trường hợp không có khóa học phù hợp

Nếu không tìm thấy khóa học đáp ứng điều kiện liên quan đến kỹ năng được lựa chọn, hệ thống phải thông báo cho người dùng.

Hệ thống không được tạo ra thông tin khóa học hoặc liên kết không có trong dữ liệu được xác minh.


## 9.4. Quy tắc quản lý dữ liệu lịch sử (Historical Data Rules)

**BR-17 — Tự động ghi nhận lộ trình được tạo thành công**

Khi một lộ trình được tạo thành công và lưu hợp lệ, hệ thống phải ghi nhận dữ liệu tương ứng để phục vụ việc truy cập lại và hỗ trợ phân tích lịch sử.

**BR-18 — Không mặc định lộ trình mới là lộ trình thành công**

Lộ trình được tạo thành công về mặt kỹ thuật không đồng nghĩa với việc người học đã hoàn thành lộ trình hoặc đạt được mục tiêu nghề nghiệp.

**BR-19 — Kiểm tra dữ liệu trước khi sử dụng**

Dữ liệu lịch sử phải đáp ứng các tiêu chí hợp lệ trước khi được sử dụng trong quy trình đề xuất hoặc huấn luyện mô hình. Các bản ghi sai cấu trúc, thiếu thông tin cần thiết hoặc không đáp ứng tiêu chí sử dụng phải được loại trừ hoặc xử lý phù hợp.

**BR-20 — Phân biệt ghi nhận dữ liệu và cập nhật mô hình**

Việc lưu lộ trình mới vào cơ sở dữ liệu không đồng nghĩa với việc mô hình đề xuất được huấn luyện lại hoặc tự động cập nhật

## 9.5. Quy tắc hoạt động của AI Tutor (AI Tutor Behavior Rules)

**BR-21 — Duy trì ngữ cảnh hội thoại**

AI Tutor phải sử dụng ngữ cảnh liên quan từ các lượt trao đổi trước đó trong cùng phiên hội thoại để hỗ trợ việc giải thích, trả lời câu hỏi và theo dõi nội dung người dùng đang học.

**BR-22 — Phản hồi phải liên quan đến yêu cầu**

AI Tutor nên ưu tiên trả lời trực tiếp câu hỏi của người dùng, sử dụng ví dụ phù hợp và điều chỉnh mức độ giải thích theo ngữ cảnh. Khi thiếu thông tin quan trọng, hệ thống có thể yêu cầu người dùng cung cấp thêm chi tiết.

**BR-23 — Không khẳng định thông tin chưa được xác minh**

AI Tutor không được trình bày thông tin do mô hình suy đoán như một sự thật đã được xác minh. Khi không đủ cơ sở để kết luận, hệ thống nên nêu rõ giới hạn hoặc mức độ không chắc chắn.

**BR-24 — Hỗ trợ sửa lỗi theo hướng giải thích**

Khi người dùng yêu cầu hỗ trợ lập trình, AI Tutor nên giải thích nguyên nhân có thể gây ra lỗi, đề xuất cách sửa và làm rõ kiến thức liên quan thay vì chỉ cung cấp đoạn mã thay thế mà không có giải thích.

**BR-25 — Không tự ý thay đổi trạng thái học tập**

AI Tutor không được tự động đánh dấu khóa học hoàn thành, thay đổi trạng thái kỹ năng hoặc ghi nhận kết quả đánh giá chỉ dựa trên nội dung hội thoại. Các thay đổi này phải tuân theo chức năng và quy tắc nghiệp vụ tương ứng.

## 9.6. Quy tắc đánh giá kỹ năng (Skill Review Rules)

**BR-26 — Đánh giá kỹ năng là tự nguyện**

Người dùng có quyền yêu cầu hoặc bỏ qua bài đánh giá kỹ năng. Kết quả đánh giá không được sử dụng để ngăn người dùng tiếp tục học hoặc khám phá các kỹ năng khác.

**BR-27 — Câu hỏi phải phù hợp với kỹ năng**

Các câu hỏi trong bài ôn tập phải thuộc các kỹ năng mà khóa học dạy, chia đều giữa các kỹ năng, và đáp ứng tiêu chí chất lượng của ngân hàng câu hỏi.

**BR-28 — Ưu tiên chấm điểm xác định đối với câu hỏi trắc nghiệm**

Đối với câu hỏi trắc nghiệm có đáp án xác định, hệ thống phải so sánh câu trả lời của người dùng với đáp án được lưu trữ để xác định tính đúng sai. Mô hình ngôn ngữ không được tự ý thay thế kết quả đối chiếu này. Đối với câu tự luận, mô hình ngôn ngữ chỉ quyết định Đạt / Chưa đạt cho từng ý của barem kèm căn cứ; điểm do hệ thống tính từ kết quả từng ý.

**BR-29 — Kết quả ôn tập cập nhật khóa học và kỹ năng**

Khi bài ôn tập đạt từ 6/10 điểm trở lên, trong cùng một giao dịch hệ thống chuyển khóa học sang Hoàn thành và ghi nhận các kỹ năng của khóa ở trạng thái Đã biết. Bài chưa đạt không thay đổi trạng thái khóa học.

**BR-30 — Kết quả phải đi kèm phản hồi phù hợp**

Sau khi hoàn thành bài đánh giá, người dùng cần nhận được điểm số và phản hồi tương ứng với kết quả.

**BR-31 — Chỉ tính bài đã nộp**

Lịch sử ôn tập chỉ gồm các bài đã nộp. Bài đang làm dở không được tính là kết quả.

**BR-35 — Ôn tập không giới hạn số lần, nhưng giới hạn bài làm dở và nộp dồn dập**

Người dùng được ôn tập không giới hạn số lần. Để bảo vệ lượt AI chấm dùng chung: (1) hai lần nộp bài của một người phải cách nhau ít nhất 2 phút — chặn công cụ nộp tự động, người học thật làm 15 câu mất vài phút nên không bị ảnh hưởng; lần nộp lỗi không tính; (2) mỗi người có tối đa 5 bài làm dở cùng lúc (tính theo khóa học; khi ôn tập theo kỹ năng trên đồ thị thì tính theo kỹ năng). Hai ngưỡng là cấu hình hệ thống (`REVIEW_SUBMIT_COOLDOWN`, `REVIEW_MAX_UNFINISHED`).

**BR-36 — Đến hạn ôn (nhắc ôn lại kỹ năng)**

Kỹ năng Đã biết của người dùng mà đã từng ôn tập đạt ít nhất một lần được nhắc ôn lại theo khoảng giãn dần: đạt lần 1 → sau 7 ngày, đạt liên tiếp lần 2 → 30 ngày, từ lần 3 → 90 ngày; lần ôn gần nhất chưa đạt → 7 ngày tính từ lần đó. Đạt bài ôn tập của một khóa được tính là đã ôn mọi kỹ năng của khóa. Kỹ năng Đang học hoặc Đã biết do người dùng tự khai mà chưa ôn lần nào không được nhắc. Quá hạn chỉ nhắc, không đổi trạng thái Đã biết. Hệ thống nhắc bằng chấm cam trên huy hiệu Ôn tập ở đồ thị lộ trình, thông báo trên chuông (gom các kỹ năng đến hạn, tối đa một lần mỗi 24 giờ) và email (tối đa một lần mỗi tuần, chỉ khi người dùng bật "Nhắc ôn tập"); mỗi lần đến hạn của một kỹ năng chỉ nhắc một lần. Các khoảng nhắc là cấu hình hệ thống (`REVIEW_DUE_INTERVALS`).

## 9.7. Quy tắc quản trị và kiểm soát dữ liệu (Administration and Data Governance Rules)

**BR-32 — Chỉ Admin được quản lý dữ liệu nền dùng chung**

Chỉ tài khoản có quyền Admin mới được phép thực hiện các thao tác quản trị đối với danh mục kỹ năng, quan hệ giữa các kỹ năng, danh mục khóa học và lộ trình mẫu.

**BR-33 — Kiểm tra quan hệ dữ liệu trước khi thay đổi**

Khi Admin thêm, sửa hoặc xóa một kỹ năng hay một mối quan hệ, hệ thống phải kiểm tra các ràng buộc liên quan để hạn chế làm mất tính nhất quán của dữ liệu đang được sử dụng.

**BR-34 — Không cho phép thay đổi dữ liệu ngoài phạm vi quyền**

Mọi thao tác quản trị phải được kiểm tra quyền ở phía máy chủ. Người dùng thông thường không được phép thay đổi dữ liệu nền dùng chung hoặc dữ liệu cá nhân thuộc tài khoản khác.

# 10. Đặc tả API Endpoint.

> Cập nhật 01/12/2026: đối chiếu với code thực tế trong `backend/app/routers` (OpenAPI của FastAPI) và `frontend/src/api`. Endpoint mà BA có nêu nhưng chưa triển khai vẫn được giữ lại, ghi trạng thái **Chưa có**.

## 10.1. Quy ước API

- Tất cả endpoint bắt đầu bằng `/api/` (không có tiền tố phiên bản như `/api/v1`). Tài liệu tương tác: `/api/docs`.
- HTTP method: `GET`, `POST`, `PATCH`, `PUT` và `DELETE`. `PATCH` dùng cho cập nhật một phần; `PUT` hiện chỉ dùng ở quan hệ kỹ năng và phiên chat (tương đương `PATCH`).
- `{id}` đại diện cho mã định danh của một tài nguyên. Riêng lộ trình học tập, mã định danh ở đường dẫn là `record_id`; một số chỗ trong code còn đặt tên là `path_id` nhưng cùng ý nghĩa.
- Danh sách có phân trang dùng `page` + `page_size` hoặc `page` + `size` (theo từng module); một số endpoint cũ dùng `skip` + `limit`.
- Các endpoint `/api/me/*` thao tác trên dữ liệu của người dùng đã xác thực.
- Liên kết khóa học trỏ đến các nền tảng MOOC bên ngoài. EduMentor không lưu trữ nội dung khóa học và không trực tiếp quản lý việc đăng ký khóa học trên các nền tảng đó.
- Từ bỏ một lộ trình học tập nghĩa là chuyển trạng thái sang `abandoned`, không xóa vĩnh viễn lịch sử.
- EduMentor chỉ theo dõi tiến trình học tập ở mức cơ bản, không theo dõi từng bài học, tiến độ xem video hoặc mức độ hoàn thành nội dung khóa học.

**Cột "Quyền"** trong các bảng:

- `Công khai`: Khách gọi được, không cần token.
- `Đăng nhập`: cần access token (`Authorization: Bearer <token>`), mọi vai trò.
- `Admin`: chỉ vai trò `admin` (chưa đăng nhập → `401`, sai vai trò → `403`).
- `Mentor`: vai trò `mentor` hoặc `admin`.

**Cột "Trạng thái"**:

- `Dùng`: backend đã có và frontend đang gọi.
- `Chỉ BE`: backend đã có, frontend chưa gọi.
- `Chưa có`: có trong yêu cầu nghiệp vụ nhưng backend chưa triển khai.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/health/health` | Công khai | Kiểm tra trạng thái hệ thống và kết nối cơ sở dữ liệu. | Dùng |

---

## 10.2. Xác thực và hồ sơ người dùng

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/auth/register` | Công khai | Đăng ký tài khoản mới. | Dùng |
| POST | `/api/auth/login` | Công khai | Xác thực người dùng và đăng nhập. | Dùng |
| POST | `/api/auth/refresh` | Công khai | Cấp cặp token mới bằng refresh token (xoay vòng refresh token). | Dùng |
| POST | `/api/auth/logout` | Công khai | Đăng xuất, thu hồi refresh token. | Dùng |
| POST | `/api/auth/forgot-password` | Công khai | Gửi email liên kết đặt lại mật khẩu (luôn trả thông báo chung). | Dùng |
| POST | `/api/auth/reset-password` | Công khai | Đặt mật khẩu mới bằng token trong liên kết. | Dùng |
| GET | `/api/me` | Đăng nhập | Lấy hồ sơ người dùng đã xác thực. | Dùng |
| PATCH | `/api/me` | Đăng nhập | Cập nhật họ tên, ngày sinh, giới tính, quê quán, số điện thoại, CCCD (email không đổi được). | Dùng |
| POST | `/api/me/avatar` | Đăng nhập | Tải ảnh đại diện lên. | Dùng |
| POST | `/api/me/change-password` | Đăng nhập | Đổi mật khẩu. | Dùng |
| GET | `/api/me/summary` | Đăng nhập | Thống kê cho trang Hồ sơ: khóa đang học, đã hoàn thành, kỹ năng đã biết, lộ trình đang theo. | Dùng |
| GET | `/api/me/skills?status=known\|learning` | Đăng nhập | Kỹ năng trong hồ sơ người dùng, lọc theo trạng thái. | Dùng |
| PATCH | `/api/me/skills` | Đăng nhập | Thêm, đổi trạng thái hoặc gỡ kỹ năng — lưu tất cả trong một request. | Dùng |
| GET | `/api/me/skills/suggestions?limit=` | Đăng nhập | Gợi ý kỹ năng chưa có trong hồ sơ (học tiếp / liên quan / phổ biến). | Dùng |
| GET | `/api/me/skills/catalog/categories` | Đăng nhập | Danh mục kỹ năng kèm số kỹ năng mỗi mục (trang Khám phá kỹ năng). | Dùng |
| GET | `/api/me/skills/catalog` | Đăng nhập | Duyệt kỹ năng theo `category`, tìm `q`, sắp xếp `sort`, phân trang `page`/`size`. | Dùng |
| GET | `/api/me/email-preferences` | Đăng nhập | Tùy chọn nhận email của người dùng. | Dùng |
| PATCH | `/api/me/email-preferences` | Đăng nhập | Bật / tắt từng loại email. | Dùng |
| GET | `/api/me/notifications?unread_only=` | Đăng nhập | Danh sách thông báo, phân trang `page`/`size`. | Dùng |
| GET | `/api/me/notifications/unread-count` | Đăng nhập | Số thông báo chưa đọc. | Dùng |
| PATCH | `/api/me/notifications/{notification_id}/read` | Đăng nhập | Đánh dấu một thông báo đã đọc. | Dùng |
| POST | `/api/me/notifications/read-all` | Đăng nhập | Đánh dấu tất cả thông báo đã đọc. | Dùng |

Danh sách khóa học của người dùng (`GET /api/me/courses`) được mô tả ở mục 10.4.

Các API `register`, `login`, `forgot-password`, `reset-password` có giới hạn tần suất (NFR-04); vượt giới hạn trả `429 Too Many Requests` kèm header `Retry-After` (số giây phải chờ).

### Quy tắc cập nhật kỹ năng người dùng

Sau khi người dùng hoàn thành bài kiểm tra ôn tập gắn với một khóa học, hệ thống cập nhật hồ sơ người dùng bằng các kỹ năng liên quan đến khóa học đó.

Frontend có thể sử dụng `PATCH /api/me/skills` để cập nhật hồ sơ kỹ năng thủ công. Tuy nhiên, trong quy trình ôn tập, backend tự động cập nhật hồ sơ thông qua logic nghiệp vụ, thay vì yêu cầu frontend gửi thêm một request riêng.

---

## 10.3. Danh mục khóa học và kỹ năng

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/courses` | Công khai | Danh mục khóa học: `search`, `skill_id`, `level`, `sort_by` (`rating` \| `num_reviews`), phân trang `page`/`page_size`. | Dùng |
| GET | `/api/courses/{course_id}` | Công khai | Chi tiết một khóa học. | Dùng |
| GET | `/api/courses/{course_id}/skills` | Công khai | Danh sách kỹ năng liên quan đến một khóa học. | Chỉ BE |
| GET | `/api/courses/{course_id}/contact` | Công khai | Thông tin liên hệ của khóa học (người đăng, email, số điện thoại) cho trang Liên hệ. | Chưa có |
| GET | `/api/skills?keyword=&skip=&limit=` | Công khai | Danh sách kỹ năng đang hoạt động, tìm theo từ khóa. | Dùng |
| GET | `/api/skills/{skill_id}` | Công khai | Chi tiết một kỹ năng. | Dùng |
| GET | `/api/skills/{skill_id}/courses` | Công khai | Kỹ năng kèm số khóa học và danh sách khóa học. | Dùng |
| POST | `/api/skills` | Công khai ⚠️ | Tạo kỹ năng. | Chỉ BE |
| PUT | `/api/skills/{skill_id}` | Công khai ⚠️ | Đổi tên kỹ năng. | Chỉ BE |
| DELETE | `/api/skills/{skill_id}` | Công khai ⚠️ | Vô hiệu hóa kỹ năng. | Chỉ BE |

Có thể kết hợp nhiều bộ lọc và tùy chọn sắp xếp bằng các query parameter. Giao diện dùng tìm kiếm, cấp độ và sắp xếp; tham số `skill_id` được dùng nội bộ (ví dụ gợi ý theo kỹ năng).

⚠️ `POST/PUT/DELETE /api/skills` hiện **không yêu cầu đăng nhập** và trùng chức năng với `/api/admin/skills` (mục 10.11). Cần gắn quyền Admin hoặc gỡ bỏ (xem mục 10.20).

---

## 10.4. Lưu khóa học và theo dõi trạng thái

EduMentor sử dụng bốn trạng thái theo dõi khóa học:

- `bookmarked`: Đã lưu để học sau.
- `ongoing`: Người dùng đã chọn truy cập và học khóa học bên ngoài.
- `completed`: Người dùng đã hoàn thành bài kiểm tra ôn tập liên quan.
- `abandoned`: Người dùng đã ngừng theo dõi khóa học.

Đây là các trạng thái theo dõi của EduMentor, không phải trạng thái đăng ký hoặc hoàn thành được báo cáo từ nền tảng MOOC bên ngoài.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/me/bookmarks` | Đăng nhập | Lưu một khóa học để học sau bằng `course_id`. | Dùng |
| GET | `/api/me/bookmarks` | Đăng nhập | Danh sách khóa học đã lưu, phân trang `page`/`page_size`. | Dùng |
| DELETE | `/api/me/bookmarks/{course_id}` | Đăng nhập | Xóa khóa học khỏi danh sách đã lưu (xóa hẳn bản ghi bookmark). | Dùng |
| POST | `/api/courses/{course_id}/join` | Đăng nhập | Ghi nhận `ongoing` (idempotent) và trả về URL bên ngoài để chuyển hướng. | Dùng |
| GET | `/api/me/courses?status=` | Đăng nhập | Khóa học của người dùng; `status` = `ongoing` \| `bookmarked` \| `completed` \| `abandoned`; mặc định loại trừ `abandoned`; phân trang `page`/`page_size`. | Dùng |
| GET | `/api/me/courses/{course_id}/status` | Đăng nhập | Trạng thái theo dõi hiện tại đối với khóa học. | Dùng |
| PATCH | `/api/me/courses/{course_id}/status` | Đăng nhập | Chuyển sang một trạng thái được phép. | Dùng |
| DELETE | `/api/me/courses/{course_id}` | Đăng nhập | Ngừng theo dõi: chuyển `ongoing` sang `abandoned`. | Dùng |

### Quy tắc theo dõi khóa học

1. Lưu khóa học sẽ tạo một bản ghi bookmark.
2. Tham gia khóa học sẽ ghi nhận trạng thái `ongoing` và trả về URL khóa học bên ngoài. Thao tác này không đăng ký khóa học thay người dùng trên nền tảng bên ngoài.
3. Xóa bookmark sẽ xóa bản ghi bookmark. Thao tác này không tự động chuyển khóa học sang `abandoned`, trừ khi đã có bản ghi theo dõi khóa học và người dùng chủ động từ bỏ khóa học.
4. Các khóa học ở trạng thái `abandoned` bị loại khỏi danh sách mặc định, nhưng có thể được xem thông qua bộ lọc `status=abandoned`.
5. Hoàn thành bài kiểm tra ôn tập sẽ đánh dấu khóa học là `completed` và kích hoạt cập nhật các kỹ năng liên quan trong hồ sơ người dùng.
6. Không đánh dấu khóa học là hoàn thành chỉ vì người dùng đã mở URL bên ngoài.

---

## 10.5. Tạo lộ trình học tập và AI Consultant

Lộ trình học tập được tạo qua AI Consultant: người dùng điền mục tiêu, AI trích xuất hồ sơ người học và kỹ năng đích, backend ánh xạ kỹ năng vào danh mục, dựng đồ thị tiên quyết cá nhân hóa và trả về **bản xem trước**. Lộ trình chỉ được lưu khi người dùng xác nhận.

### Sinh lộ trình

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/learning-paths-generation/options` | Công khai | Lựa chọn cho form tạo lộ trình: cấp độ nghề nghiệp, mức thành thạo, chứng chỉ, lĩnh vực. | Dùng |
| POST | `/api/learning-paths-generation/generate_ai_2` | Đăng nhập | AI v2: trích xuất hồ sơ → kỹ năng đích → đồ thị tiên quyết cá nhân hóa (bản xem trước). | Dùng |
| POST | `/api/learning-paths-generation/confirm-2` | Đăng nhập | Chấp nhận (lưu lộ trình + hồ sơ người học + đồ thị) hoặc từ chối bản xem trước v2. | Dùng |
| POST | `/api/learning-paths-generation/generate` | Công khai ⚠️ | Sinh bản xem trước theo luồng v1. | Dùng |
| POST | `/api/learning-paths-generation/confirm` | Đăng nhập | Xác nhận hoặc từ chối bản xem trước v1. | Dùng |
| POST | `/api/learning-paths-generation/learning_path_generate` | Công khai ⚠️ | Sinh lộ trình bất đồng bộ (luồng cũ). | Chỉ BE |
| POST | `/api/learning-paths-generation/generate_ai_2/raw` | Công khai ⚠️ | Đầu ra thô của mô hình (chỉ để kiểm thử). | Chỉ BE |
| POST | `/api/chat/learning-path` | Đăng nhập | Tạo lộ trình qua hội thoại với AI Consultant. Đã được thay bằng luồng form + `generate_ai_2`. | Chưa có |

### Quản lý lộ trình

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/learning-paths` | Đăng nhập | Lộ trình của người dùng: `keyword`, `goal_type`, `status`, `skip`/`limit`. (Thay cho `/api/me/learning-paths` trong bản BA cũ.) | Dùng |
| GET | `/api/learning-paths/{record_id}` | Đăng nhập | Chi tiết lộ trình, gồm trạng thái, node và cạnh. | Dùng |
| GET | `/api/learning-paths/{record_id}/profile` | Đăng nhập | Ảnh chụp hồ sơ người học và thông tin đồ thị đã sinh của lộ trình AI v2. | Dùng |
| POST | `/api/learning-paths` | Admin | Tạo trực tiếp một lộ trình mới (không qua AI). | Chỉ BE |
| PATCH | `/api/learning-paths/{record_id}/abandon?student_id=` | Công khai ⚠️ | Từ bỏ lộ trình (chuyển sang `abandoned`). | Chỉ BE |
| GET | `/api/learning-paths/stat?student_id=` | Công khai ⚠️ | Thống kê lộ trình của một học viên. | Chỉ BE |
| PATCH | `/api/learning-paths/{record_id}` | Đăng nhập | Cập nhật thông tin lộ trình. | Chưa có |

### Chia sẻ lộ trình

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/learning-paths/{record_id}/share` | Đăng nhập | Bật chia sẻ, trả về `share_code`. | Dùng |
| DELETE | `/api/learning-paths/{record_id}/share` | Đăng nhập | Tắt chia sẻ. | Dùng |
| GET | `/api/learning-paths/shared/{share_code}` | Đăng nhập | Xem lộ trình được chia sẻ. | Dùng |
| POST | `/api/learning-paths/shared/{share_code}/clone` | Đăng nhập | Sao chép lộ trình được chia sẻ vào danh sách của người dùng. | Dùng |

### Trạng thái lộ trình học tập

- `ongoing`: Người dùng đang theo đuổi lộ trình.
- `completed`: Tất cả node bắt buộc đã hoàn thành hoặc được công nhận là đã biết.
- `abandoned`: Người dùng đã ngừng theo đuổi lộ trình.

Lộ trình được đề xuất không tự động trở thành lộ trình đã được chấp nhận cho đến khi người dùng xác nhận (`confirm` / `confirm-2`).

Nếu người dùng chỉ thực hiện các thay đổi nhỏ, hệ thống nên cập nhật lộ trình hiện tại. Nếu họ thay thế lộ trình bằng một mục tiêu hoặc lộ trình khác biệt đáng kể, hệ thống nên tạo lộ trình mới và giữ lại lịch sử của lộ trình cũ.

---

## 10.6. Các node trong lộ trình học tập

Mỗi node đại diện cho một kỹ năng thuộc một lộ trình học tập cụ thể. Danh sách node được trả về trong `GET /api/learning-paths/{record_id}`.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/learning-paths-nodes/{record_id}/nodes/{skill_id}` | Công khai ⚠️ | Chi tiết một node. | Chỉ BE |
| POST | `/api/learning-paths-nodes/{record_id}/nodes` | Đăng nhập | Thêm một node kỹ năng vào lộ trình. | Dùng |
| PATCH | `/api/learning-paths-nodes/{record_id}/nodes/{skill_id}` | Đăng nhập | Cập nhật thuộc tính node như `node_role`, `added_by`, `display_order`. | Dùng |
| DELETE | `/api/learning-paths-nodes/{record_id}/nodes/{skill_id}` | Đăng nhập | Xóa node kỹ năng và các cạnh liên quan trong lộ trình. | Dùng |

### Quy tắc node

- Khóa chính tổng hợp là `(path_id, skill_id)`.
- Một kỹ năng chỉ được xuất hiện một lần trong cùng một lộ trình.
- `node_role` có thể là `prerequisite`, `optional`, `extension` hoặc `NULL`.
- `added_by` có giá trị `system` hoặc `user`.
- `display_order` quyết định thứ tự hiển thị, không xác định quan hệ tiên quyết.
- Vai trò kỹ năng mục tiêu cần được lưu riêng, không gộp chung với `node_role`.
- Nếu xóa một node đang được tham chiếu bởi các cạnh trong lộ trình, hệ thống phải xóa hoặc cập nhật những cạnh đó.

**Lưu ý:** Thiết kế bảng hiện tại cũng cần một trường như `is_required` nếu muốn phân biệt node bắt buộc với node tùy chọn khi xác định lộ trình đã hoàn thành hay chưa.

---

## 10.7. Các cạnh trong lộ trình học tập

Các cạnh đại diện cho mối liên kết giữa những node kỹ năng trong một lộ trình cụ thể. Mã lộ trình truyền qua query `record_id`; `from_skill_id`, `to_skill_id` và `relation_type` nằm trong body. Danh sách cạnh được trả về trong `GET /api/learning-paths/{record_id}`.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/learning-path-edges/add?record_id=` | Đăng nhập | Thêm kết nối giữa hai node hiện có. | Dùng |
| PATCH | `/api/learning-path-edges/update?record_id=` | Đăng nhập | Cập nhật loại quan hệ của một cạnh. | Dùng |
| DELETE | `/api/learning-path-edges/remove?record_id=` | Đăng nhập | Xóa một kết nối. | Dùng |

### Quy tắc cạnh

- Cả hai kỹ năng ở hai đầu cạnh phải tồn tại dưới dạng node trong cùng một lộ trình.
- Khi quan hệ là `prerequisite`, kỹ năng nguồn được học trước kỹ năng đích.
- `relation_type` phải nhất quán với thiết kế bảng cạnh đã thống nhất.
- Xóa node không được để lại các cạnh mồ côi.

---

## 10.8. Gợi ý khóa học theo kỹ năng trong lộ trình

Hệ thống chỉ truy xuất gợi ý khi người dùng chọn một node kỹ năng, thay vì tự động gợi ý khóa học cho tất cả node ngay khi tạo lộ trình.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/courses/recommendations?skill_id=&level=&limit=` | Đăng nhập | Gợi ý khóa học cho node kỹ năng đang chọn. | Dùng |
| GET | `/api/learning-paths-nodes/{record_id}/nodes/{skill_id}/recommendation` | Công khai ⚠️ | Gợi ý khóa học theo lộ trình và kỹ năng (đang trong giai đoạn cập nhật). | Chỉ BE |

### Quy trình gợi ý

Backend cần thực hiện các bước sau:

1. Xác minh kỹ năng được chọn thuộc lộ trình tương ứng.
2. Truy xuất các khóa học có liên quan đến kỹ năng đó.
3. Xếp hạng hoặc lọc khóa học dựa trên mức độ liên quan đến kỹ năng, điểm đánh giá, số lượt đánh giá và các tín hiệu gợi ý đã thống nhất.
4. Trả về thông tin khóa học cùng URL bên ngoài.

API không nên xem điểm đánh giá cao là bằng chứng duy nhất cho thấy khóa học phù hợp nhất. Mức độ liên quan đến kỹ năng phải tiếp tục là yếu tố quan trọng hàng đầu.

---

## 10.9. Chat với AI Tutor

AI Tutor duy trì ngữ cảnh hội thoại trong từng phiên và hỗ trợ giải thích kiến thức, gỡ lỗi và tạo bài tập củng cố.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/chat/sessions` | Đăng nhập | Tạo một phiên hội thoại mới với gia sư AI. | Dùng |
| GET | `/api/chat/sessions` | Đăng nhập | Danh sách phiên hội thoại của người dùng. | Dùng |
| GET | `/api/chat/sessions/{session_id}` | Đăng nhập | Thông tin một phiên. | Dùng |
| PATCH | `/api/chat/sessions/{session_id}` | Đăng nhập | Cập nhật phiên (ví dụ đổi tiêu đề). `PUT` cùng đường dẫn có tác dụng tương tự. | Dùng |
| DELETE | `/api/chat/sessions/{session_id}` | Đăng nhập | Xóa phiên hội thoại. | Dùng |
| GET | `/api/chat/sessions/{session_id}/messages` | Đăng nhập | Danh sách tin nhắn trong một phiên. | Dùng |
| POST | `/api/chat/sessions/{session_id}/messages` | Đăng nhập | Gửi tin nhắn và nhận phản hồi từ AI. | Dùng |
| POST | `/api/chat/ask` | Công khai | Hỏi đáp nhanh cho Khách (không lưu phiên) — dùng cho bong bóng hỗ trợ. | Dùng |

### Hành vi của AI Tutor

- Duy trì ngữ cảnh hội thoại trong phiên.
- Hỗ trợ giải thích khái niệm, cung cấp ví dụ mã nguồn và phân tích lỗi.
- Tạo bài tập củng cố, bao gồm ba câu hỏi trắc nghiệm dựa trên chủ đề vừa thảo luận khi phù hợp.
- Liên kết mỗi phiên hội thoại với người dùng đã xác thực.

---

## 10.10. Hệ thống ôn tập

Mỗi bài ôn tập theo khóa học gồm 15 câu (12 trắc nghiệm, 3 tự luận) lấy từ các kỹ năng của khóa; câu trắc nghiệm chia đều giữa các kỹ năng. Ngoài ra học viên có thể ôn tập theo từng kỹ năng trên đồ thị lộ trình; khi ngân hàng thiếu câu, AI soạn đề ở nền.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/courses/{course_id}/review` | Đăng nhập | Thông tin trước khi làm: kỹ năng của khóa, số câu, ngưỡng đạt, bài đang làm dở, lý do chưa thể ôn tập. | Dùng |
| POST | `/api/courses/{course_id}/review-attempts` | Đăng nhập | Bắt đầu bài mới, hoặc trả lại bài đang làm dở (`resumed=true`). | Dùng |
| GET | `/api/skills/{skill_id}/review` | Đăng nhập | Ôn tập theo kỹ năng: thông tin và lý do chưa thể ôn. | Dùng |
| POST | `/api/skills/{skill_id}/review-attempts?path=` | Đăng nhập | Bắt đầu ôn theo kỹ năng (`path` = lộ trình đang mở). Thiếu câu → `202` kèm `generation`: AI đang soạn đề ở nền. | Dùng |
| GET | `/api/skills/{skill_id}/generation?job_id=` | Đăng nhập | Tiến độ việc AI soạn đề của kỹ năng (`404` nếu chưa có việc nào). | Dùng |
| GET | `/api/review-attempts/{attempt_id}` | Đăng nhập | Câu hỏi và câu trả lời đã lưu của bài đang làm (không lộ đáp án / barem). | Dùng |
| PATCH | `/api/review-attempts/{attempt_id}/answers` | Đăng nhập | Lưu câu trả lời khi Tạm rời, làm tiếp sau (gửi một phần hoặc tất cả). | Dùng |
| DELETE | `/api/review-attempts/{attempt_id}` | Đăng nhập | Bỏ bài làm dở: xóa hẳn, không điểm, không vào lịch sử. Bài đã nộp → `409`. | Dùng |
| POST | `/api/review-attempts/{attempt_id}/submit` | Đăng nhập | Nộp bài, chấm điểm, cập nhật khóa học và kỹ năng nếu đạt, gửi email kết quả. | Dùng |
| GET | `/api/me/review/skills?skill_ids=1,2,3` | Đăng nhập | Ôn tập trên đồ thị lộ trình: mỗi kỹ năng → các khóa đã tham gia ôn tập được, kèm lần làm gần nhất. | Dùng |
| GET | `/api/me/review-history` | Đăng nhập | Lịch sử ôn tập, lọc `course_id`, `skill_id`, `passed`, phân trang `page`/`size`. | Dùng |
| GET | `/api/me/review-history/{attempt_id}` | Đăng nhập | Chi tiết một lần làm: từng câu, đáp án đã chọn, đáp án đúng, giải thích, điểm từng ý. | Dùng |

API quản trị ngân hàng câu hỏi, chấm lại tự luận và mentor: xem mục 10.12.

### Quy trình nộp bài

1. Kiểm tra bài thuộc người dùng hiện tại và chưa nộp; lần nộp trước của người này đã cách ít nhất 2 phút (chưa đủ → `429` kèm `Retry-After`, bài giữ nguyên).
2. Chấm từng câu: trắc nghiệm theo đáp án lưu sẵn; tự luận gửi AI chấm song song theo barem (chờ tối đa 20 giây, quá thì bài chuyển Đang chấm và chấm tiếp ở nền; AI lỗi thì chấm theo từ khóa). Câu bỏ trống được 0 điểm.
3. Cộng điểm thang 10 và so với ngưỡng đạt (mặc định 6/10, đọc từ cấu hình).
4. Lưu kết quả, kết quả từng ý của câu tự luận, nhật ký chấm và thời điểm nộp.
5. Nếu đạt: chuyển khóa học sang `completed` và ghi nhận kỹ năng của khóa ở trạng thái `known`, trong cùng một giao dịch.
6. Gửi email kết quả cho người dùng.

---

## 10.11. Quản trị — Khóa học, kỹ năng và quan hệ

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/courses` | Admin | Danh sách khóa học: `search`, `level`, phân trang `page`/`page_size`. | Dùng |
| POST | `/api/admin/courses` | Admin | Thêm khóa học mới. | Dùng |
| GET | `/api/admin/courses/{course_id}` | Admin | Chi tiết khóa học. | Dùng |
| PATCH | `/api/admin/courses/{course_id}` | Admin | Cập nhật thông tin khóa học. | Dùng |
| DELETE | `/api/admin/courses/{course_id}` | Admin | Xóa khóa học khỏi danh mục. | Dùng |
| GET | `/api/admin/skills` | Admin | Danh sách kỹ năng: `search`, `is_active`, phân trang `page`/`page_size` (tối đa 100). | Dùng |
| POST | `/api/admin/skills` | Admin | Thêm kỹ năng mới (trùng tên → `409`). | Dùng |
| PATCH | `/api/admin/skills/{skill_id}` | Admin | Đổi tên hoặc trạng thái kích hoạt của kỹ năng. | Chỉ BE |
| DELETE | `/api/admin/skills/{skill_id}` | Admin | Xóa kỹ năng; nếu đang được dùng trong khóa học, lộ trình hoặc quan hệ kỹ năng thì chỉ vô hiệu hóa (`action`: `deleted` \| `deactivated`). | Dùng |
| GET | `/api/admin/course-skill-relations` | Admin | Danh sách liên kết khóa học – kỹ năng, lọc `course_id`, `skill_id`. | Chỉ BE |
| POST | `/api/admin/course-skill-relations` | Admin | Liên kết một khóa học với một kỹ năng. | Dùng |
| DELETE | `/api/admin/course-skill-relations/{course_id}/{skill_id}` | Admin | Xóa liên kết giữa khóa học và kỹ năng. | Dùng |
| GET | `/api/skills/skill_relation/{skill_id}` | Công khai | Các quan hệ đi vào và đi ra của một kỹ năng, kèm tên hai kỹ năng. | Dùng |
| POST | `/api/skills/skill_relation` | Admin | Tạo quan hệ `prerequisite`, `extension` hoặc `related` (`from_skill_id` → `to_skill_id`). | Dùng |
| PUT | `/api/skills/skill_relation/{from_skill_id}/{to_skill_id}` | Admin | Đổi loại quan hệ giữa hai kỹ năng. | Dùng |
| DELETE | `/api/skills/skill_relation/{from_skill_id}/{to_skill_id}` | Admin | Xóa quan hệ giữa hai kỹ năng. | Dùng |

Quan hệ kỹ năng nằm dưới `/api/skills/skill_relation` (không phải `/api/admin/skill-relations` như bản BA cũ). Quy tắc tạo quan hệ: không tự liên kết, hai kỹ năng phải tồn tại (`404`), không trùng quan hệ và không tạo quan hệ ngược chiều khi đã có chiều kia (`400`).

---

## 10.12. Quản trị — Ngân hàng câu hỏi ôn tập và mentor

Thay cho nhóm `/api/admin/questions` trong bản BA cũ.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/review/questions` | Admin | Danh sách câu hỏi: lọc `course_id`, `skill_id`, `type`, `level`, `source`, `is_active`, `review_status`, `q`, `latest_only`; phân trang `page`/`size`. | Dùng |
| POST | `/api/admin/review/questions` | Admin | Thêm câu hỏi. | Dùng |
| GET | `/api/admin/review/questions/{question_id}` | Admin | Chi tiết câu hỏi kèm lịch sử phiên bản. | Dùng |
| PATCH | `/api/admin/review/questions/{question_id}` | Admin | Sửa câu hỏi (câu đã có bài làm → tự tạo phiên bản mới). | Dùng |
| DELETE | `/api/admin/review/questions/{question_id}` | Admin | Xóa câu hỏi (đã có bài làm → chỉ tắt). | Chỉ BE |
| POST | `/api/admin/review/questions/{question_id}/activate` | Admin | Bật câu hỏi. | Dùng |
| POST | `/api/admin/review/questions/{question_id}/deactivate` | Admin | Tắt câu hỏi. | Dùng |
| POST | `/api/admin/review/questions/{question_id}/approve` | Admin | Duyệt câu do AI soạn. | Dùng |
| POST | `/api/admin/review/questions/{question_id}/reject` | Admin | Từ chối câu do AI soạn. | Dùng |
| GET | `/api/admin/review/questions/{question_id}/suggested-code` | Admin | Mã gợi ý khi duyệt (ví dụ `VAR-TN-15`). | Dùng |
| GET | `/api/admin/review/skills/{skill_id}/suggested-code?type=` | Admin | Mã gợi ý cho câu sắp thêm của kỹ năng. | Dùng |
| GET | `/api/admin/review/readiness?course_id=` | Admin | Mức sẵn sàng ôn tập của khóa (đủ câu để ráp đề chưa). | Dùng |
| GET | `/api/admin/review/skills/search?q=&limit=` | Admin | Tìm kỹ năng theo tên → `skill_id`. | Dùng |
| GET | `/api/admin/review/skills/{skill_id}/chunks` | Admin | Đoạn tri thức của kỹ năng (nguồn RAG để soạn và chấm). | Dùng |
| POST | `/api/admin/review/skills/{skill_id}/chunks` | Admin | Thêm đoạn tri thức. | Dùng |
| POST | `/api/admin/review/skills/{skill_id}/chunks/generate` | Admin | AI viết đoạn tri thức còn thiếu từ mô tả khóa học, lưu ngay. | Dùng |
| PATCH | `/api/admin/review/chunks/{chunk_id}` | Admin | Sửa đoạn tri thức. | Dùng |
| DELETE | `/api/admin/review/chunks/{chunk_id}` | Admin | Xóa đoạn tri thức (đang có câu dùng → `409`). | Dùng |
| GET | `/api/admin/review/skill-scopes` | Admin | Phạm vi ôn tập theo kỹ năng (nhãn AI / admin): lọc `label`, `category`, `source`, `q`, `skill_id`; phân trang. | Dùng |
| PATCH | `/api/admin/review/skill-scopes/{skill_id}` | Admin | Đặt nhãn phạm vi cho kỹ năng. | Dùng |
| GET | `/api/admin/review/flags` | Admin | Câu tự luận cần xem lại (FR-57): lọc `status` (open / resolved / all), `reason`, `course_id`; phân trang; kèm số lượng theo từng lý do. | Dùng |
| POST | `/api/admin/review/flags/{attempt_id}/{position}/resolve` | Admin | Chấm lại Đạt / Không đạt cho từng ý (kèm ghi chú); trả điểm mới, kết quả bài có đổi không, khóa học có chuyển Hoàn thành không. | Dùng |
| GET | `/api/admin/review-attempts/{attempt_id}/trace` | Admin | Vết RAG, prompt và kết quả chấm của một lượt ôn tập. | Chỉ BE |
| GET | `/api/admin/review/reports` | Admin | Câu bị mentor phản ánh (gom theo câu hỏi): lọc `status`, `reason`, `skill_id`; phân trang. | Dùng |
| GET | `/api/admin/review/reports/count` | Admin | Số câu đang có phản ánh chờ xử lý. | Dùng |
| POST | `/api/admin/review/reports/{question_id}/resolve` | Admin | Xử lý phản ánh: `dismiss` (bật lại, coi như Đạt) hoặc `keep_disabled`; báo lại mentor. | Dùng |
| GET | `/api/admin/review/mentors` | Admin | Danh sách mentor ôn tập. | Dùng |
| POST | `/api/admin/review/mentors` | Admin | Gán vai trò mentor cho tài khoản có sẵn (theo email). | Dùng |
| DELETE | `/api/admin/review/mentors/{user_id}` | Admin | Thu hồi vai trò mentor (về học viên). | Dùng |
| GET | `/api/mentor/review-questions` | Mentor | Hàng chờ duyệt câu AI soạn: lọc `status`, `skill_id`; phân trang. | Dùng |
| POST | `/api/mentor/review-questions/{question_id}/pass` | Mentor | Đánh dấu câu Đạt. | Dùng |
| POST | `/api/mentor/review-questions/{question_id}/report` | Mentor | Phản ánh lỗi — câu bị tắt ngay, chờ admin xử lý. | Dùng |

---

## 10.13. Quản trị — Dữ liệu tham chiếu AI và cấu hình hệ thống

Vai trò nghề nghiệp, alias và kỹ năng đích được lưu trong Qdrant để AI Consultant ánh xạ mục tiêu của người dùng.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/job-roles?active_only=` | Admin | Danh sách vai trò nghề. | Dùng |
| POST | `/api/admin/job-roles` | Admin | Tạo vai trò nghề (kèm alias và kỹ năng đích). | Dùng |
| GET | `/api/admin/job-roles/{role_id}` | Admin | Chi tiết vai trò nghề. | Dùng |
| PATCH | `/api/admin/job-roles/{role_id}` | Admin | Sửa vai trò nghề. | Dùng |
| DELETE | `/api/admin/job-roles/{role_id}` | Admin | Xóa vai trò (vô hiệu hóa nếu lộ trình còn tham chiếu). | Chỉ BE |
| DELETE | `/api/admin/job-roles/{role_id}/with-candidates` | Admin | Xóa vai trò nghề cùng toàn bộ kỹ năng đích. | Dùng |
| POST | `/api/admin/job-roles/{role_id}/aliases` | Admin | Thêm alias cho vai trò. | Chỉ BE |
| DELETE | `/api/admin/job-role-aliases/{alias_name}` | Admin | Xóa alias vai trò. | Chỉ BE |
| POST | `/api/admin/job-roles/{role_id}/candidate-skills` | Admin | Thêm kỹ năng đích cho vai trò. | Dùng |
| DELETE | `/api/admin/job-roles/{role_id}/candidate-skills/{skill_id}` | Admin | Gỡ kỹ năng đích khỏi vai trò. | Dùng |
| GET | `/api/admin/skill-aliases?skill_id=` | Admin | Danh sách alias kỹ năng. | Chỉ BE |
| POST | `/api/admin/skill-aliases` | Admin | Thêm alias kỹ năng. | Chỉ BE |
| PATCH | `/api/admin/skill-aliases/{alias_name}` | Admin | Sửa alias kỹ năng. | Chỉ BE |
| DELETE | `/api/admin/skill-aliases/{alias_name}` | Admin | Xóa alias kỹ năng. | Chỉ BE |
| GET | `/api/admin/system-settings/ai-key` | Admin | Trạng thái Gemini API Key của hệ thống. | Dùng |
| POST | `/api/admin/system-settings/ai-key` | Admin | Cập nhật Gemini API Key. | Dùng |
| POST | `/api/admin/system-settings/ai-key/test` | Admin | Kiểm tra kết nối Gemini API Key. | Dùng |

---

## 10.14. Quản trị — Lộ trình học tập cơ bản (Base Learning Paths)

Base learning path là các mẫu lộ trình có thể tái sử dụng, mô tả những kỹ năng mục tiêu ban đầu và mối quan hệ giữa chúng cho các mục tiêu phổ biến. Chúng giúp AI Consultant tạo ra điểm xuất phát nhất quán trước khi mở rộng lộ trình bằng đồ thị kỹ năng chung và các lộ trình lịch sử tương tự.

Backend chưa triển khai nhóm API này (`routers/v1/endpoints/admin/base_paths.py` mới là khung TODO); trang quản trị hiện dùng dữ liệu mẫu. Vai trò nghề và kỹ năng đích ở mục 10.13 đang đảm nhận phần "điểm xuất phát" cho AI Consultant.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/base-learning-paths` | Admin | Danh sách mẫu lộ trình học tập cơ sở. | Chưa có |
| POST | `/api/admin/base-learning-paths` | Admin | Tạo mẫu lộ trình mới. | Chưa có |
| GET | `/api/admin/base-learning-paths/{template_id}` | Admin | Chi tiết mẫu, gồm kỹ năng mục tiêu và các kết nối. | Chưa có |
| PATCH | `/api/admin/base-learning-paths/{template_id}` | Admin | Cập nhật thông tin hoặc cấu hình mẫu. | Chưa có |
| DELETE | `/api/admin/base-learning-paths/{template_id}` | Admin | Vô hiệu hóa hoặc xóa mẫu theo quy tắc sử dụng và lưu trữ lịch sử. | Chưa có |
| GET / POST | `/api/admin/base-learning-paths/{template_id}/nodes` | Admin | Lấy / thêm kỹ năng trong mẫu. | Chưa có |
| PATCH / DELETE | `/api/admin/base-learning-paths/{template_id}/nodes/{skill_id}` | Admin | Cập nhật / xóa node trong mẫu. | Chưa có |
| GET / POST | `/api/admin/base-learning-paths/{template_id}/edges` | Admin | Lấy / thêm kết nối giữa các kỹ năng trong mẫu. | Chưa có |
| PATCH / DELETE | `/api/admin/base-learning-paths/{template_id}/edges/{from_skill_id}/{to_skill_id}` | Admin | Cập nhật / xóa kết nối trong mẫu (tùy chọn). | Chưa có |

### Quy trình tạo lộ trình từ mẫu cơ sở

Khi người học gửi mục tiêu:

1. Mô hình AI diễn giải yêu cầu và xác định mục tiêu cùng các kỹ năng đích.
2. Backend tìm mẫu lộ trình cơ sở phù hợp nếu có.
3. Backend ánh xạ các kỹ năng vào danh mục kỹ năng.
4. Mở rộng các quan hệ tiên quyết liên quan bằng đồ thị kỹ năng chung.
5. Truy xuất các lộ trình lịch sử tương tự và sử dụng chúng làm dữ liệu tham khảo bổ sung.
6. Tạo lộ trình đề xuất để người dùng xem xét và chấp nhận.

Mẫu lộ trình cơ sở cung cấp điểm xuất phát có thể tái sử dụng, nhưng không bắt buộc tất cả người dùng có cùng mục tiêu phải nhận một lộ trình giống hệt nhau.

---

## 10.15. Quản trị — Dữ liệu lộ trình học tập lịch sử (tùy chọn)

Các endpoint này không bắt buộc đối với phiên bản thử nghiệm ban đầu, nhưng hữu ích nếu quản trị viên cần kiểm tra hoặc nhập dữ liệu lịch sử phục vụ Collaborative Filtering. Backend chưa triển khai.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/historical-learning-paths` | Admin | Danh sách bản ghi lộ trình lịch sử. | Chưa có |
| GET | `/api/admin/historical-learning-paths/{record_id}` | Admin | Chi tiết một bản ghi lịch sử. | Chưa có |
| POST | `/api/admin/historical-learning-path-imports` | Admin | Nhập một nhóm bản ghi lịch sử đã được kiểm tra. | Chưa có |
| GET | `/api/admin/historical-learning-path-imports/{import_id}` | Admin | Trạng thái và kết quả của một lần nhập dữ liệu. | Chưa có |

Quá trình nhập dữ liệu lịch sử cần kiểm tra các tham chiếu kỹ năng, quan hệ giữa các bản ghi, dữ liệu trùng lặp và sự phân biệt giữa dữ liệu tổng hợp với dữ liệu người dùng thực tế. Dữ liệu được nhập không được tự động ghi đè lên lộ trình đang sử dụng của người dùng.

---

## 10.16. Liên hệ và phản hồi

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/feedback` | Đăng nhập | Gửi phản hồi: `target` (`course` hoặc `system`), `course_id` khi về khóa học, `feedback_type`, `content` (tối đa 1000 ký tự). | Dùng |
| GET | `/api/feedback/my` | Đăng nhập | Các phản hồi người dùng đã gửi. | Dùng |
| GET | `/api/admin/feedback` | Admin | Danh sách phản hồi: `search`, `target_type`, `feedback_type`, `time_range`, `status`; phân trang `skip`/`limit`; kèm số liệu tổng hợp. | Dùng |
| GET | `/api/admin/feedback/{feedback_id}` | Admin | Chi tiết một phản hồi. | Dùng |
| PATCH | `/api/admin/feedback/{feedback_id}` | Admin | Cập nhật phản hồi (ví dụ trạng thái xử lý). | Dùng |
| DELETE | `/api/admin/feedback/{feedback_id}` | Admin | Xóa phản hồi. | Dùng |
| PATCH | `/api/admin/feedback/{feedback_id}/restore` | Admin | Khôi phục phản hồi đã xóa. | Dùng |

---

## 10.17. Quản trị — Lộ trình của người dùng

Hiện có hai nhóm API cùng phục vụ màn này; frontend đang gọi cả hai.

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| GET | `/api/admin/user-paths/overview` | Admin | Số liệu tổng hợp lộ trình toàn hệ thống. | Dùng |
| GET | `/api/admin/user-paths/users` | Admin | Danh sách người dùng kèm số liệu lộ trình: `search`, `search_by` (`user` …), `goal`; phân trang `page`/`page_size`. | Dùng |
| GET | `/api/admin/user-paths/users/{user_id}` | Admin | Chi tiết các lộ trình của một người dùng (chỉ đọc). | Dùng |
| GET | `/api/learning-paths/admin/users?search=` | Admin | Danh sách học viên kèm số lộ trình. | Dùng |
| GET | `/api/learning-paths/admin/users/{student_id}` | Admin | Lộ trình của một học viên, kèm tên vai trò nghề (Qdrant): lọc `status`, `skip`/`limit`. | Dùng |
| GET | `/api/learning-paths/admin/paths/{record_id}/profile` | Admin | Ảnh chụp hồ sơ người học và đồ thị đã sinh của một lộ trình. | Dùng |

---

## 10.18. AI tư vấn khóa học

| Method | Endpoint | Quyền | Mô tả | Trạng thái |
|---|---|---|---|---|
| POST | `/api/chat/course-advisor` | Công khai | Gửi câu hỏi tới AI tư vấn khóa học; nếu có token thì dùng thêm kỹ năng của học viên. Chỉ gợi ý khóa học có trong danh mục. | Chưa có |

Frontend `courseAdvisor.api.js` mới là khung TODO; hỏi đáp nhanh cho Khách hiện đi qua `POST /api/chat/ask` (mục 10.9).

---

## 10.19. Quy tắc chung cho API

- **Xác thực:** Endpoint công khai (Khách gọi được): đăng ký, đăng nhập, refresh, quên và đặt lại mật khẩu, danh mục và chi tiết khóa học, kỹ năng (chỉ đọc), quan hệ kỹ năng (chỉ đọc), tùy chọn form tạo lộ trình, hỏi đáp nhanh `/api/chat/ask`. Các endpoint `/api/me*` và chức năng học tập yêu cầu đăng nhập; endpoint `/api/admin/*` và các thao tác ghi quan hệ kỹ năng yêu cầu vai trò admin; `/api/mentor/*` yêu cầu vai trò mentor hoặc admin.
- **Kiểm tra dữ liệu:** Kiểm tra request body, ID, giá trị trạng thái được phép và các tham chiếu trước khi sửa dữ liệu.
- **Tính nhất quán:** Sử dụng transaction cho các thao tác sửa nhiều bản ghi liên quan, chẳng hạn như xóa node cùng các cạnh của nó.
- **Lịch sử:** Ưu tiên thay đổi trạng thái thay vì xóa vĩnh viễn đối với lộ trình và bản ghi theo dõi khóa học khi lịch sử cần được giữ lại để phân tích.
- **Xử lý lỗi:** Trả về cấu trúc lỗi nhất quán `{"detail": ...}` cho dữ liệu đầu vào không hợp lệ (`422`), truy cập trái phép (`401`/`403`), tài nguyên không tồn tại (`404`) và chuyển trạng thái xung đột (`409`).
- **Phân trang:** Các endpoint trả về danh sách nên hỗ trợ phân trang khi số lượng kết quả có thể lớn.
- **Kiểm tra đầu ra AI:** Xác thực mục tiêu và kỹ năng do mô hình tạo ra bằng danh mục kỹ năng trước khi tạo lộ trình.
- **Gợi ý:** Không đưa điểm ôn tập vào xếp hạng khóa học, trừ khi quy tắc nghiệp vụ này được thay đổi rõ ràng sau đó.

---

## 10.20. Chênh lệch cần xử lý (đối chiếu 01/12/2026)

**Rủi ro phân quyền** — các endpoint đánh dấu ⚠️ ở trên:

| Endpoint | Vấn đề | Đề xuất |
|---|---|---|
| `POST/PUT/DELETE /api/skills…` | Ai cũng tạo, sửa, vô hiệu hóa kỹ năng được, không cần đăng nhập. | Gắn `require_admin` hoặc gỡ bỏ, dùng `/api/admin/skills`. |
| `PATCH /api/learning-paths/{record_id}/abandon?student_id=` | Không cần đăng nhập; truyền `student_id` bất kỳ là từ bỏ được lộ trình của người khác. | Lấy người dùng từ token (`get_current_user`), bỏ `student_id`. |
| `GET /api/learning-paths/stat?student_id=` | Xem thống kê của học viên bất kỳ mà không cần đăng nhập. | Lấy từ token hoặc chỉ cho admin. |
| `GET /api/learning-paths-nodes/{record_id}/nodes/{skill_id}` và `…/recommendation` | Đọc node của lộ trình bất kỳ mà không cần đăng nhập. | Gắn xác thực, kiểm tra quyền sở hữu lộ trình. |
| `POST /api/learning-paths-generation/generate`, `learning_path_generate`, `generate_ai_2/raw` | Gọi mô hình AI không cần đăng nhập → dễ bị lạm dụng tài nguyên. | Yêu cầu đăng nhập; `raw` chỉ bật ở môi trường dev. |

**Khác biệt so với bản BA cũ:**

- Đường dẫn đổi tên: `/api/me/learning-paths` → `/api/learning-paths`; node `/api/learning-paths/{id}/nodes…` → `/api/learning-paths-nodes/{record_id}/nodes…`; cạnh `/api/learning-paths/{id}/edges/{from}/{to}` → `/api/learning-path-edges/{add|update|remove}?record_id=`; `/api/admin/skill-relations` → `/api/skills/skill_relation`; `/api/admin/questions` → `/api/admin/review/questions`; `/api/admin/users`, `/api/admin/learning-path-goals` → `/api/admin/user-paths/*`.
- Chưa triển khai: `GET /api/courses/{course_id}/contact`, `POST /api/chat/learning-path`, `PATCH /api/learning-paths/{record_id}`, `GET` danh sách node / cạnh riêng (đang trả về trong chi tiết lộ trình), toàn bộ base learning paths, dữ liệu lịch sử, `POST /api/chat/course-advisor`.
- Từ bỏ lộ trình dùng `PATCH …/abandon` thay cho `DELETE /api/learning-paths/{path_id}`.
- Đặt tên chưa thống nhất (snake_case `skill_relation`, `generate_ai_2`, `learning_path_generate` lẫn với kebab-case; `/api/health/health` bị lặp). Nên chuẩn hóa sang kebab-case khi nhóm thống nhất.
- Frontend: `consultant.api.js`, `nodeSuggestions.api.js`, `pathGraph.api.js` đang rỗng; `courseAdvisor.api.js` là khung TODO.

# 11. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA)

## 11.1. Mục đích nghiệm thu

Tiêu chí nghiệm thu xác định điều kiện để đánh giá EduMentor AI có đáp ứng các yêu cầu chức năng, nghiệp vụ và chất lượng hay không. Việc nghiệm thu bao gồm kiểm thử chức năng, tích hợp, bảo mật, hiệu năng và đánh giá AI/ML.

## 11.2. Quản lý tài khoản và bảo mật

**AC-01 — Xác thực và phân quyền**
- Người dùng có thể đăng ký, đăng nhập, đăng xuất, quên và đặt lại mật khẩu, đổi mật khẩu bằng các luồng hợp lệ.
- Khách chỉ dùng được các chức năng công khai; chức năng cần đăng nhập chuyển tới trang đăng nhập.
- Access Token và Refresh Token được xác thực đúng; token hết hạn hoặc không hợp lệ bị từ chối.
- Refresh Token bị thu hồi không thể sử dụng để cấp token mới.
- User chỉ truy cập dữ liệu cá nhân của mình; Admin mới được quản lý dữ liệu dùng chung.
- Password cần được mã hóa trước khi lưu vào database.
- Đăng nhập sai 5 lần trong 15 phút thì email bị khóa tạm (mã 429); đăng nhập đúng xóa bộ đếm.x

## 11.3. Tạo và quản lý lộ trình học tập

### AC-02 — Phân tích mục tiêu và trích xuất hồ sơ người học

- Hệ thống tiếp nhận mục tiêu bằng ngôn ngữ tự nhiên.
- AI Consultant xác định được loại mục tiêu theo các trường hợp được hỗ trợ.
- Đối với mục tiêu nghề nghiệp, hệ thống trích xuất được vai trò nghề nghiệp mong muốn.
- Hệ thống trích xuất được các trường thông tin hồ sơ người học có bằng chứng từ dữ liệu đầu vào.
- Hệ thống phân biệt được kỹ năng người dùng khai báo và kỹ năng suy ra từ bối cảnh thực tế.
- Các trường trình độ hoặc thời gian kinh nghiệm không có bằng chứng phải được ghi nhận là chưa xác định.
- Kết quả AI phải tuân thủ schema và được kiểm tra trước khi sử dụng.
- Vai trò và kỹ năng được trích xuất phải được đối chiếu với danh mục tương ứng.
- Yêu cầu chưa đủ rõ ràng phải được xử lý bằng cơ chế yêu cầu làm rõ hoặc ghi nhận các trường chưa xác định.

Chất lượng trích xuất được đánh giá trên tập dữ liệu kiểm thử độc lập bằng các chỉ số phù hợp như Precision, Recall, F1-score và tỷ lệ đầu ra hợp lệ.

### AC-03 — Tạo Learning Graph cá nhân hóa

- Hệ thống xác định được các kỹ năng mục tiêu từ vai trò nghề nghiệp hoặc yêu cầu dự án.
- Hệ thống kết hợp được kỹ năng khai báo, kinh nghiệm thực tế và lịch sử học tập để xác định trạng thái kỹ năng.
- Các trạng thái `Known`, `Learning` và `Unknown` được thể hiện và xử lý nhất quán.
- Hệ thống không tự động kết luận người dùng đã biết một kỹ năng chỉ vì người dùng đề cập tên kỹ năng.
- Backend sử dụng kỹ năng hiện tại và kỹ năng mục tiêu để xây dựng Learning Graph.
- Các quan hệ kỹ năng phải tham chiếu đến dữ liệu hợp lệ trong Skill Graph.
- Những kỹ năng đã được xác định là `Known` được xử lý theo quy tắc cá nhân hóa để hạn chế việc đề xuất học lại.
- Lộ trình được tạo phải thể hiện cấu trúc kỹ năng và trạng thái phù hợp với hồ sơ người học.
- Người dùng có thể xem lại lộ trình đã lưu.
- Lộ trình chỉ mang tính định hướng, không bắt buộc người dùng tuân theo thứ tự học cố định.

---

## 11.4. Đề xuất khóa học và theo dõi tiến độ

### AC-04 — Đề xuất khóa học theo thời gian

- Khóa học được truy xuất theo kỹ năng đã chọn và phải có quan hệ Course–Skill Mapping hợp lệ.
- Hệ thống phân tích được các định dạng `schedule` được hỗ trợ.
- Các định dạng thời lượng hợp lệ phải được chuyển đổi thành tổng số giờ chính xác theo quy tắc tính toán.
- Đối với định dạng tháng và số giờ học mỗi tuần, hệ thống sử dụng hệ số quy đổi 4,345 tuần/tháng.
- Các khóa học không có dữ liệu thời lượng hợp lệ phải được ghi nhận là chưa xác định.
- Workload đại diện của kỹ năng được tính bằng Median của các khóa học có thời lượng hợp lệ.
- Tổng workload của lộ trình được tính bằng tổng workload các kỹ năng, mỗi kỹ năng chỉ tính một lần.
- Nếu có ít nhất một kỹ năng chưa xác định được workload, tổng workload lộ trình phải được ghi nhận là chưa xác định.
- Hệ thống sử dụng thời gian học khả dụng và thời hạn mục tiêu của người dùng để hỗ trợ ưu tiên khóa học.
- Các khóa học có thời lượng ngắn hơn và phù hợp hơn với ràng buộc thời gian được ưu tiên theo quy tắc xếp hạng đã triển khai.
- Thông tin và liên kết khóa học phải khớp với dữ liệu đã lưu.
- Khi không có khóa học phù hợp, hệ thống thông báo rõ ràng và không tạo dữ liệu giả.
- Điểm đánh giá kỹ năng không ảnh hưởng đến thứ hạng khóa học.

### AC-05 — Theo dõi tiến độ

- Người dùng có thể lưu khóa học, cập nhật trạng thái và xem lại tiến độ.
- Dữ liệu tiến độ được lưu chính xác và không thể bị người dùng khác tùy ý thay đổi.

## 11.5. AI Tutor và đánh giá kỹ năng

**AC-06 — AI Tutor**
- AI Tutor hỗ trợ hội thoại nhiều lượt, giải thích kiến thức và hỗ trợ gỡ lỗi lập trình.
- Ngữ cảnh giữa các phiên được tách biệt; lỗi dịch vụ AI được xử lý phù hợp.

**AC-07 — Ôn tập theo khóa học**
- Bài ôn tập có 15 câu (12 trắc nghiệm, 3 tự luận) theo kỹ năng của khóa; trắc nghiệm chấm theo đáp án lưu sẵn, tự luận do AI chấm từng ý theo barem; đạt từ 6/10.
- Bài làm dở được lưu và mở lại đúng; mỗi khóa có tối đa một bài dở, tổng cộng tối đa 5 bài dở; bỏ bài dở thì bài bị xóa, không vào lịch sử.
- Hai lần nộp cách nhau dưới 2 phút thì lần sau bị chặn với thông báo thời gian chờ.
- Đạt bài thì khóa học thành Hoàn thành và kỹ năng thành Đã biết.
- Kết quả, phản hồi và lịch sử đánh giá được lưu chính xác.
- Người dùng không bắt buộc phải làm bài đánh giá để tiếp tục học.
- Admin chấm lại câu bị gắn cờ thì điểm và kết quả bài được tính lại đúng; đổi sang Chưa đạt không kéo lùi tiến độ.

## 11.6. Quản trị và dữ liệu lịch sử

**AC-08 — Chức năng Admin**
- Admin có thể quản lý danh mục kỹ năng, quan hệ kỹ năng, khóa học và lộ trình mẫu theo quyền được cấp.
- Hệ thống kiểm tra tính hợp lệ của dữ liệu và các quan hệ phụ thuộc trước khi lưu thay đổi.

**AC-09 — Dữ liệu lịch sử**
- Lộ trình đã lưu được ghi nhận theo thiết kế.
- Dữ liệu lịch sử phải được kiểm tra trước khi sử dụng để huấn luyện hoặc đề xuất.

## 11.7. Đánh giá AI/ML và hiệu năng

**AC-10 — Chất lượng AI/ML**
- Mô hình trích xuất kỹ năng được đánh giá trên tập kiểm thử độc lập bằng các chỉ số phù hợp như Precision, Recall và F1-score.
- Hệ thống đề xuất được đánh giá bằng Precision@K hoặc NDCG@K khi có dữ liệu phù hợp, đồng thời so sánh với baseline.
- AI chấm tự luận được so với người chấm trên bộ bài chuẩn (MAE, RMSE, QWK, khớp từng ý, kappa) và so với chấm từ khóa.
- Kết quả đánh giá phải được ghi nhận; không tuyên bố mô hình vượt trội nếu chưa có bằng chứng.

**AC-11 — Hiệu năng và xử lý lỗi**
- Các thao tác thông thường hướng đến thời gian phản hồi không quá 2 giây trong điều kiện kiểm thử đã xác định.
- Thời gian xử lý AI được đo lường và so sánh với mục tiêu đã thống nhất.

## 11.8. Liên hệ, quản trị phản hồi và hỗ trợ

**AC-12 — Phản hồi**
- Học viên gửi được phản hồi về khóa học hoặc hệ thống; nội dung rỗng hoặc quá 1000 ký tự bị từ chối.
- Khách xem được thông tin liên hệ nhưng không gửi được phản hồi.
- Admin tìm, lọc, sắp xếp được phản hồi và mở chi tiết.

**AC-13 — Lộ trình người dùng**
- Admin xem được danh sách người dùng, mục tiêu phổ biến và lộ trình của từng người ở chế độ chỉ đọc.

**AC-14 — Bong bóng hỗ trợ và AI tư vấn khóa học**
- Bong bóng hiển thị đúng trang, ẩn ở các trang đã quy định.
- AI tư vấn chỉ gợi ý khóa học có trong danh mục.

# 12. GIẢ ĐỊNH, RÀNG BUỘC VÀ RỦI RO (ASSUMPTIONS, CONSTRAINTS, AND RISKS)

## 12.1. Giả định (Assumptions)

- **AS-01:** Người dùng cung cấp mục tiêu học tập và thông tin kỹ năng hiện tại tương đối chính xác.
- **AS-02:** Dữ liệu kỹ năng, quan hệ kỹ năng và khóa học được xây dựng hoặc thu thập từ các nguồn phù hợp.
- **AS-03:** Các dịch vụ AI hoặc mô hình được lựa chọn có thể tích hợp với backend của hệ thống.
- **AS-04:** Dữ liệu lịch sử có thể được sử dụng hợp pháp và đủ chất lượng để hỗ trợ hệ thống đề xuất.
- **AS-05:** Các khóa học bên ngoài cung cấp liên kết truy cập hợp lệ; EduMentor AI không trực tiếp quản lý nội dung khóa học hoặc việc đăng ký học.

## 12.2. Ràng buộc (Constraints)

- **CT-01 — Thời gian:** Dự án được phát triển trong khoảng hai tháng, giới hạn phạm vi triển khai và kiểm thử.
- **CT-02 — Tài nguyên phần cứng:** Khả năng chạy mô hình AI cục bộ bị giới hạn bởi cấu hình máy tính và bộ nhớ khả dụng.
- **CT-03 — Dữ liệu:** Số lượng và chất lượng dữ liệu lịch sử, dữ liệu khóa học và dữ liệu đánh giá có thể chưa đủ để huấn luyện mô hình phức tạp.
- **CT-04 — Chi phí:** Việc sử dụng API AI bên ngoài có thể phát sinh chi phí và phụ thuộc vào giới hạn sử dụng của nhà cung cấp.
- **CT-05 — Phạm vi:** Phiên bản prototype ưu tiên lĩnh vực IT/ML; các lĩnh vực nghề nghiệp khác có thể được mở rộng trong tương lai.

## 12.3. Rủi ro và biện pháp giảm thiểu (Risks and Mitigation)

| Mã | Rủi ro | Biện pháp giảm thiểu |
|---|---|---|
| RK-01 | AI đề xuất kỹ năng không phù hợp hoặc không tồn tại | Đối chiếu với danh mục kỹ năng và kiểm tra đầu ra trước khi lưu. |
| RK-02 | Khóa học lỗi thời hoặc liên kết không còn hoạt động | Cho phép Admin cập nhật dữ liệu và kiểm tra liên kết định kỳ khi có thể. |
| RK-03 | Mô hình đề xuất hoạt động kém do thiếu dữ liệu | Ưu tiên phương pháp kết hợp đồ thị kỹ năng và content-based filtering; bổ sung collaborative filtering. |
| RK-04 | Mô hình AI vượt quá khả năng phần cứng hoặc thời gian dự án | Ưu tiên mô hình nhỏ, API bên ngoài hoặc xử lý bất đồng bộ tùy tài nguyên thực tế. |
| RK-05 | Rò rỉ dữ liệu cá nhân hoặc token xác thực | Áp dụng phân quyền phía máy chủ, bảo vệ token, kiểm soát truy cập và không ghi token vào log. |
| RK-06 | Phạm vi dự án quá lớn, không hoàn thành đúng hạn | Ưu tiên chức năng cốt lõi và đưa các tính năng mở rộng vào giai đoạn sau. |
| RK-07 | AI Tutor đưa ra thông tin hoặc lời giải không chính xác | Kiểm thử theo kịch bản, yêu cầu AI nêu rõ giới hạn và cho phép người dùng xác minh kết quả. |

# 13. MA TRẬN TRUY VẾT YÊU CẦU (REQUIREMENTS TRACEABILITY MATRIX)

## 13.1. Mục đích

Ma trận truy vết yêu cầu (RTM) giúp đảm bảo mỗi yêu cầu quan trọng trong tài liệu BA được liên kết với chức năng triển khai và tiêu chí nghiệm thu tương ứng. Ma trận hỗ trợ theo dõi tiến độ phát triển, xác định các yêu cầu chưa được triển khai và kiểm tra mức độ hoàn thành của hệ thống.

## 13.2. Ma trận truy vết yêu cầu

| Mã yêu cầu | Yêu cầu | Phân hệ triển khai | Tiêu chí nghiệm thu |
|---|---|---|---|
| FR-01–FR-02, FR-44–FR-46 | Tài khoản, xác thực và quản lý token | Authentication | AC-01 |
| FR-03–FR-04 | Hồ sơ người dùng và kỹ năng hiện tại | User Profile, Learner Profile Extraction | AC-01, AC-02 |
| FR-05–FR-09, FR-06A–FR-06C | Tiếp nhận mục tiêu, phân tích ý định, trích xuất hồ sơ, ánh xạ vai trò và kỹ năng mục tiêu, tạo lộ trình | AI Consultant, Learner Profile Extraction, Role and Skill Mapping, Path Generator | AC-02, AC-03 |
| FR-10–FR-11 | Xem và quản lý lộ trình, khám phá kỹ năng linh hoạt | Learning Path Management | AC-03 |
| FR-12–FR-16, FR-13A, FR-14A–FR-14C | Truy xuất khóa học, phân tích schedule, ước lượng workload và đề xuất theo ràng buộc thời gian | Course Recommendation, Schedule Parser, Workload Estimation | AC-04 |
| FR-17–FR-19, FR-58 | Theo dõi tiến độ, lịch sử học tập và xác định trạng thái kỹ năng | Learning Progress, Learner Skill Evaluation | AC-03, AC-05 |
| FR-20–FR-23 | Hội thoại và hỗ trợ học tập bằng AI | AI Tutor | AC-06 |
| FR-24–FR-29, FR-54, FR-57 | Ôn tập theo khóa học, bài làm dở, lịch sử, ngân hàng câu hỏi, xem lại kết quả AI chấm | Course Review | AC-07 |
| FR-30–FR-35 | Quản lý dữ liệu dùng chung | Admin Management | AC-08 |
| FR-36–FR-39 | Quản lý dữ liệu lịch sử và hỗ trợ AI/ML | Historical Data, ML Pipeline | AC-09, AC-10 |
| FR-40–FR-43 | Kiểm soát truy cập, kiểm tra đầu vào và xử lý lỗi | Security, Validation, Error Handling | AC-01, AC-11 |
| FR-47–FR-49 | Quên, đặt lại, đổi mật khẩu; giao diện Tối/Sáng | Authentication, User Profile | AC-01 |
| FR-50–FR-52 | Liên hệ, gửi phản hồi, quản trị phản hồi | Feedback | AC-12 |
| FR-53 | Admin xem lộ trình người dùng | Admin Management | AC-13 |
| FR-55–FR-56 | Bong bóng hỗ trợ, AI tư vấn khóa học | Support, AI Advisor | AC-14 |

## 13.3. Quy tắc sử dụng ma trận

- **Truy vết đầy đủ:** Mỗi yêu cầu chức năng phải liên kết với ít nhất một phân hệ triển khai và một tiêu chí nghiệm thu phù hợp.
- **Theo dõi triển khai:** Cập nhật trạng thái yêu cầu thành Chưa triển khai (Not Started), Đang triển khai (In Progress), Đã triển khai (Implemented) hoặc Đã kiểm thử (Tested).
- **Quản lý thay đổi:** Khi yêu cầu thay đổi, cần xem xét các phân hệ và trường hợp kiểm thử bị ảnh hưởng, đặc biệt là các thành phần AI Consultant, Learner Skill Evaluation, Learning Graph và Course Recommendation.
- **Xác nhận hoàn thành:** Chỉ đánh dấu yêu cầu đã nghiệm thu khi có bằng chứng kiểm thử phù hợp.

## 13.4. Kết quả mong đợi

Ma trận truy vết giúp nhóm phát triển xác định rõ phạm vi triển khai và kiểm thử của EduMentor AI, hạn chế bỏ sót yêu cầu và hỗ trợ đánh giá mức độ hoàn thành của prototype trước khi bàn giao.