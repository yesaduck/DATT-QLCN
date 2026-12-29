# 📜 NHẬT KÝ LỊCH SỬ KIỂM THỬ (TEST EXECUTION & CHANGELOG)

- **Dự án:** Quản lý Nhiệm vụ Cá nhân & Nhóm (TaskFlow / To-Do List)
- **Tester thực hiện:** Nguyễn Hoàng Minh Nhật (MSSV: 2374802010363)
- **Tài liệu này dùng để:** Ghi nhận lịch sử kiểm thử theo thời gian, theo dõi các chức năng đã test và dễ dàng **bổ sung thêm chức năng mới kèm ngày thêm (Date Added)** khi dự án phát triển tiếp.

---

## 1. Bảng theo dõi lịch sử cập nhật Test Case (Test Evolution Log)

| Ngày cập nhật (Date) | Phiên bản (Version) | Phân hệ / Chức năng thêm mới (Feature Tested) | Người test | Số ca test | Kết quả thực tế | Ghi chú / Link chi tiết |
| :---: | :---: | :--- | :---: | :---: | :---: | :--- |
| **10/11/2026** | **v1.0 (MVP)** | Khởi tạo khung kiểm thử cơ bản:<br>- Xác thực tài khoản (Register, Login, JWT)<br>- Nhiệm vụ cá nhân cơ bản (CRUD Task, Category) | Nguyễn Hoàng Minh Nhật | 20 | 20/20 PASS | Khung kiểm thử cơ bản ban đầu |
| **17/11/2026** | **v1.1 (Agile)** | Bổ sung kiểm thử mở rộng theo mã nguồn thực tế:<br>- Kiểm tra Audit History, Bình luận Task<br>- Phân hệ Dự án nhóm & Quản lý thành viên<br>- Quản lý Sprint & Biểu đồ Burndown Chart<br>- Phân hệ Quản trị viên (Admin Panel, User CRUD, Cleanup)<br>- Kiểm thử tải / Rate Limiting chống Brute-force | Nguyễn Hoàng Minh Nhật | 36 | 34 PASS<br>2 DEFECT | Đã lập Bug Report ghi nhận lỗi validate title rỗng ở BE |
| **19/11/2026** | **v1.2 (Hardening)** | Đồng bộ code mới từ `main` và kiểm thử bổ sung:<br>- Chính sách độ phức tạp mật khẩu mạnh (Chữ cái, Chữ số, Ký tự đặc biệt)<br>- Giới hạn kích thước file Avatar (5MB) và thông báo lỗi rõ ràng<br>- Thống kê chuỗi ngày Streak theo múi giờ địa phương (UTC+7)<br>- Bộ lọc nhiệm vụ linh hoạt (`filter_date`, `created_from`, `created_to`)<br>- Endpoint Admin: Kích hoạt quét nhắc việc khẩn cấp (`trigger-reminders`)<br>- Endpoint Admin: Kiểm tra cấu hình email SMTP (`test-email`) | Nguyễn Hoàng Minh Nhật | 7 | 7/7 PASS (100%) | Đạt chuẩn an toàn và chính sách mật khẩu |
| **29/11/2026** | **v1.3 (Optimization)** | Đồng bộ đợt cập nhật 27 commits mới từ `main`:<br>- Xử lý an toàn dữ liệu JSON sai định dạng (Graceful 400 Malformed JSON Error Handler)<br>- Cơ chế cấp liên kết Đặt lại mật khẩu trực tiếp (`devResetUrl`) chống tắc nghẽn khi thiếu SMTP<br>- Quản trị Admin: Bộ lọc vai trò người dùng đa năng (`role = all / admin / user`)<br>- Quản trị Admin: Phân rã số liệu tài khoản theo phương thức đăng nhập (`google` vs `email`)<br>- Giới hạn tần suất đăng nhập Google Firebase riêng (`oauthLimiter`: 150 req/15p)<br>- Tối ưu hóa hiệu năng cơ sở dữ liệu: Đánh chỉ mục B-Tree (Indexes) cho Tasks, Comments, Projects | Nguyễn Hoàng Minh Nhật | 5 | 5/5 PASS (100%) | Toàn bộ 27 commits mới đã được kiểm thử và nghiệm thu thành công |
| **30/12/2026** | **v1.4 (Final Sync & Audit)** | Đồng bộ mã nguồn hoàn thiện (`bcba5de` trên `main`) & chạy lại Postman Collection (`todo-api.postman_collection.json`):<br>- Xác nhận xóa `node-cron`/`scheduler.js`/`trigger-reminders` (`86c3b05`) & chuyển `test-email` sang SendGrid (`b21d073`)<br>- Cập nhật script Postman Collection cho đúng schema API hiện tại (`data.task.id`, `status: "done"`, `totalUsers`) và bổ sung `reorder` + `notifications`<br>- Xác nhận lại `BUG-01` vẫn còn tái hiện được trên `POST /api/tasks` | Nguyễn Hoàng Minh Nhật | 19 (Postman) | 19/19 PASS *(sau khi sửa script Postman)* | Giữ nguyên `BUG-01` làm minh chứng Defect Log; đã cập nhật README & `testcase-admin.md` |
| *[Sau này]* | *v1.5* | *Các đợt nâng cấp bảo trì tiếp theo...* | *Nhật* | *...* | *...* | *(Chỉ cần thêm dòng mới vào đây khi có chức năng mới)* |

---

## 2. Báo cáo khiếm khuyết phần mềm (Bug Report / Defect Log)

### 🐛 BUG-01: Backend cho phép tạo nhiệm vụ khi Tiêu đề (Title) rỗng hoặc chỉ chứa khoảng trắng
- **Mã lỗi:** `BUG-01`
- **Mức độ nghiêm trọng (Severity):** Medium | **Độ ưu tiên (Priority):** High
- **API Endpoint:** `POST /api/tasks`
- **Ngày phát hiện:** 17/11/2026 | **Xác nhận lại:** 30/12/2026 (vẫn còn tái hiện trên commit `bcba5de`) | **Người phát hiện:** Nguyễn Hoàng Minh Nhật
- **Mô tả:** Khi gửi body `{ "title": "", "priority": "medium" }` hoặc `{ "title": "   ", "priority": "medium" }`, Backend (`taskController.createTask` dòng 348 gán `title: title ? title.trim() : ''`) không kiểm tra chuỗi rỗng và vẫn lưu bản ghi `title = ""` vào CSDL MySQL (`Task` model chỉ có `allowNull: false`, chưa có `notEmpty`), trả về `201 Created` thay vì `400 Bad Request` ("Tiêu đề nhiệm vụ không được để trống"). *(Ghi chú: Trên giao diện Frontend tại `TaskModal.jsx`, `Dashboard.jsx` và `ProjectDetailPage.jsx` đã chặn `!title.trim()`, nên lỗi chỉ xảy ra khi gọi trực tiếp API).*
- **Các bước tái hiện:**
  1. Đăng nhập qua `POST /api/auth/login` để lấy JWT `accessToken`.
  2. Gửi request `POST /api/tasks` kèm header `Authorization: Bearer <accessToken>` và body JSON `{"title": "", "priority": "medium"}` (hoặc `{"title": "   ", "priority": "medium"}`).
  3. Quan sát phản hồi: API trả về HTTP `201 Created` và đối tượng `data.task` có `"title": ""`.
- **Đề xuất khắc phục cho Thiện (BE):** Bổ sung validation `if (!title || !String(title).trim()) return res.status(400).json({ success: false, message: 'Tiêu đề nhiệm vụ không được để trống' });` trong `taskController.createTask` (và `taskController.updateTask` nếu sửa `title` thành rỗng), hoặc thêm middleware `body('title').trim().notEmpty()` trong `server/routes/taskRoutes.js` kèm `validate: { notEmpty: true }` trên `Task.title`.
- **Trạng thái:** Đang chờ Dev sửa *(giữ nguyên không sửa theo yêu cầu kiểm thử đồ án)*.

### ℹ️ NOTE-01: Mã trạng thái khi Email đã tồn tại
- **Mã ghi nhận:** `NOTE-01` | **Ngày kiểm tra:** 17/11/2026
- **Endpoint:** `POST /api/auth/register`
- **Thực tế:** Trả về HTTP `409 Conflict` (đúng chuẩn RESTful RFC 7231 thay vì 400).
- **Trạng thái:** Đã cập nhật tài liệu kiểm thử đồng bộ.
