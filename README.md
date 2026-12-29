# 🚀 TaskFlow – Hệ Thống Quản Lý Nhiệm Vụ Cá Nhân & Dự Án Nhóm (Personal & Team Task Management)

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Demo-brightgreen?style=for-the-badge&logo=vercel)](https://to-do-list-khaki-alpha-95.vercel.app/dashboard)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%208-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Express 5](https://img.shields.io/badge/Backend-Express%205%20%7C%20Node.js-000000?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MySQL 8](https://img.shields.io/badge/Database-MySQL%208.0%20%7C%20Sequelize-4479A1?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![Multi-Language](https://img.shields.io/badge/i18n-16%20Languages-5145E5?style=for-the-badge)](./client/src/config/i18n.js)

> **Đồ án thực tập / Chuyên ngành:** Ngành **Công nghệ Phần mềm** – Lớp **CNPM07** (Học kỳ HK261)  
> **Trường Đại học Văn Lang** – Khoa Công nghệ Thông tin  
> **Giảng viên hướng dẫn:** ThS. Trần Công Thanh  
> **Đơn vị thực tập:** Xưởng Phát triển Phần mềm  

---

## 🌐 Trải Nghiệm Trực Tuyến (Live Production Demo)

Hệ thống đã được đóng gói và triển khai Frontend trên Vercel (kết nối Backend API trên Render & MySQL Cloud):

| Cổng truy cập | Đường dẫn trực tiếp | Mục đích sử dụng |
|---|---|---|
| 🖥️ **Bảng điều khiển người dùng (Dashboard)** | [**to-do-list-khaki-alpha-95.vercel.app/dashboard**](https://to-do-list-khaki-alpha-95.vercel.app/dashboard) | Không gian làm việc cá nhân, bảng Kanban 3 cột, Streak & Thông báo |
| 🔑 **Đăng nhập dùng chung (User & Admin)** | [**to-do-list-khaki-alpha-95.vercel.app/login**](https://to-do-list-khaki-alpha-95.vercel.app/login) | Xác thực tài khoản Email/Mật khẩu hoặc Google; tự điều hướng `/admin/dashboard` nếu là Admin (`/admin/login` tự chuyển hướng về đây) |
| 🛡️ **Cổng Quản trị viên (Admin Portal)** | [**to-do-list-khaki-alpha-95.vercel.app/admin/dashboard**](https://to-do-list-khaki-alpha-95.vercel.app/admin/dashboard) | Giám sát hệ thống, quản lý người dùng và nhiệm vụ (yêu cầu tài khoản `role = admin`) |

> *(Tài khoản Admin khởi tạo mặc định khi boot database lần đầu được cấu hình qua biến môi trường `ADMIN_DEFAULT_EMAIL` và `ADMIN_DEFAULT_PASSWORD` trong `server/.env`, không lưu cứng mật khẩu trong mã nguồn hay tài liệu. Người dùng thường có thể đăng ký trực tiếp tại `/register` hoặc đăng nhập nhanh qua Google.)*

---

## 📑 Mục Lục
- [1. Giới thiệu tổng quan](#1-giới-thiệu-tổng-quan)
- [2. Đội ngũ phát triển & Phân công trách nhiệm](#2-đội-ngũ-phát-triển--phân-công-trách-nhiệm)
- [3. Tính năng cốt lõi của hệ thống](#3-tính-năng-cốt-lõi-của-hệ-thống)
- [4. Kiến trúc công nghệ & Tối ưu hóa hiệu năng](#4-kiến-trúc-công-nghệ--tối-ưu-hóa-hiệu-năng)
- [5. Hệ thống kiểm thử & Đảm bảo chất lượng (QA/QC)](#5-hệ-thống-kiểm-thử--đảm-bảo-chất-lượng-qaqc)
- [6. Cấu trúc thư mục dự án](#6-cấu-trúc-thư-mục-dự-án)
- [7. Hướng dẫn cài đặt & Khởi chạy môi trường Local](#7-hướng-dẫn-cài-đặt--khởi-chạy-môi-trường-local)
- [8. Danh mục API Backend (69 Endpoints)](#8-danh-mục-api-backend-69-endpoints)
- [9. Quy tắc làm việc nhóm trên Git (Git Flow)](#9-quy-tắc-làm-việc-nhóm-trên-git-git-flow)

---

## 1. Giới Thiệu Tổng Quan

**TaskFlow** là ứng dụng web quản lý năng suất cá nhân và điều phối công việc nhóm theo phương pháp Agile/Scrum, giúp theo dõi tiến độ trực quan, hạn chế trễ hạn và đồng bộ hoạt động giữa các thành viên.

Hệ thống kết hợp mô hình quản lý việc cá nhân hiện đại (**Todoist, TickTick**) với quy trình dự án nhóm linh hoạt (**Kanban / Sprint / Backlog / Burndown Chart**):
- **Cá nhân:** Ghi nhận nhiệm vụ nhanh, phân loại theo danh mục màu sắc, gán mức độ ưu tiên (`low`, `medium`, `high`, `urgent`), Story Points (`1, 2, 3, 5, 8, 13`), khung giờ thực hiện, kéo-thả chuyển cột hoặc sắp xếp thứ tự dọc, theo dõi chuỗi ngày duy trì năng suất (**Streak Tracker**) và nhận nhắc việc đến hạn (48h) / quá hạn ngay tại **Trung tâm thông báo (Notification Center)** trong ứng dụng.
- **Nhóm dự án:** Tạo không gian dự án chung, phân quyền thành viên (`owner`, `member`, `viewer`), quản lý **Backlog** kiểu Jira, phân kỳ **Sprints**, bảng **Kanban 4 cột**, theo dõi **Activity Feed**, bình luận và biểu đồ **Burndown Chart** đa chế độ (`Line`, `Bar`, `Pie` theo số lượng task hoặc Story Points).
- **Quản trị hệ thống:** Cung cấp Dashboard phân tích số liệu thời gian thực (biểu đồ hoạt động 7 ngày, phân bổ ưu tiên/trạng thái, tỷ lệ đăng nhập Google vs Email), quản lý tài khoản và nhiệm vụ toàn hệ thống, sao lưu JSON và dọn dẹp tác vụ đã hủy.

---

## 2. Đội Ngũ Phát Triển & Phân Công Trách Nhiệm

Dự án được xây dựng và hoàn thiện bởi nhóm sinh viên thuộc ngành **Công nghệ Phần mềm** (Khoa CNTT – Trường Đại học Văn Lang):

| Thành viên | Vai trò phụ trách | Trách nhiệm chính trong dự án |
|---|---|---|
| **Nguyễn Phạm Quang Thiện**<br>*(Leader)* | **Backend & Database Architect** | - Thiết kế kiến trúc CSDL quan hệ MySQL, tối ưu chỉ mục B-Tree.<br>- Phát triển toàn bộ RESTful API (Express 5, Sequelize ORM).<br>- Xây dựng xác thực JWT, Google OAuth 2.0 / Firebase, OTP 6 chữ số qua SendGrid HTTP API.<br>- Phát triển Trung tâm thông báo nhắc hạn trong ứng dụng và phân quyền RBAC.<br>- Triển khai máy chủ backend và đồng bộ cơ sở dữ liệu cloud. |
| **Nguyễn Thái Khánh Hòa** | **Frontend & UI/UX Engineer** | - Xây dựng SPA giao diện Soft Purple Minimal SaaS (React 19 + Vite 8 + Pure CSS Design Tokens).<br>- Phát triển bảng Kanban kéo-thả (chuyển cột & sắp xếp dọc), Jira-style Backlog, Burndown Chart đa chế độ.<br>- Triển khai OTP 6 ô, Light/Dark/System theme (ripple effect) và hệ thống đa ngôn ngữ 16 thứ tiếng.<br>- Xử lý Client Authentication, State Management, responsive và deploy Vercel. |
| **Nguyễn Hoàng Minh Nhật**<br>*(MSSV: 2374802010363)* | **QA / Tester & Technical Documenter** | - Lập kế hoạch kiểm thử tổng thể (**Master Test Plan**) và ma trận RTM.<br>- Soạn thảo và thực thi bộ Test Cases toàn diện (Auth, Tasks, Projects, Admin).<br>- Tự động hóa kiểm thử API bằng **Postman Collection v2.1 (Newman)** và Node.js test runner.<br>- Duy trì nhật ký tiến hóa kiểm thử (**Date Added History**) & Defect Log (`BUG-01`, `NOTE-01`).<br>- Biên tập tài liệu đặc tả, báo cáo Word (`.docx`) và Excel (`.xlsx`). |

---

## 3. Tính Năng Cốt Lõi Của Hệ Thống

### 👤 3.1. Xác thực & Bảo mật tài khoản (Authentication & Security)
- **Đăng nhập hợp nhất (`/login`):** User và Admin dùng chung trang đăng nhập (`/admin/login` tự động chuyển hướng sang `/login`); tài khoản có `role = 'admin'` tự động điều hướng vào `/admin/dashboard`.
- **Xác thực & Chống Brute-force:** JWT Access Token (`15m`) + Refresh Token Cookie (`7d`), mã hóa mật khẩu bằng `bcryptjs`, Rate Limiter riêng cho Auth (`20 req/15p`) và Google Firebase OAuth (`150 req/15p`), Helmet HTTP headers và bộ xử lý lỗi JSON sai định dạng (`400 Bad Request`).
- **Đăng nhập Google:** Hỗ trợ Google OAuth 2.0 (`GET /api/auth/google`) và Google Firebase (`POST /api/auth/google-firebase`).
- **Chính sách mật khẩu:**
  - **Đăng ký & Đổi mật khẩu:** Tối thiểu **6 ký tự**, bắt buộc có ít nhất 1 **chữ cái** (`[a-zA-Z]`, không bắt buộc chữ hoa), 1 **chữ số** (`[0-9]`) và 1 **ký tự đặc biệt** (`[^a-zA-Z0-9]`).
  - **Đặt lại mật khẩu (`reset-password`):** Kiểm tra tối thiểu **6 ký tự** và khớp mật khẩu xác nhận (chưa áp dụng ràng buộc chữ/số/ký tự đặc biệt như lúc đăng ký).
- **OTP 6 chữ số (Quên mật khẩu & Đổi mật khẩu):** Gửi mã OTP 6 chữ số (hết hạn sau 5 phút) qua **SendGrid HTTP API** (`send-otp`, `forgot-password`, `send-change-password-otp`); hỗ trợ cơ chế fallback trả về `devResetUrl` khi máy chủ chưa cấu hình `SENDGRID_API_KEY`.
- **Hồ sơ, Avatar & Phiên làm việc:** Cập nhật thông tin cá nhân, tải lên/xóa ảnh đại diện (tối đa **5MB**), xem thông tin phiên đăng nhập hiện tại (`/sessions`).

### 📋 3.2. Không gian quản lý nhiệm vụ cá nhân (`/dashboard`)
- **Bảng Kanban 3 cột & Kéo-thả 2 chiều:** 3 cột **`Cần làm` (`todo`)**, **`Đang làm` (`in_progress`)**, **`Hoàn thành` (`done`)**; hỗ trợ thêm nhanh ngay trong cột, kéo-thả chuyển cột và kéo-thả sắp xếp vị trí dọc (`PATCH /api/tasks/reorder`).
- **Thuộc tính nhiệm vụ đầy đủ:** Tiêu đề, mô tả, mức độ ưu tiên (`low`, `medium`, `high`, `urgent`), Story Points (`1, 2, 3, 5, 8, 13`), ngày đến hạn (`due_date`), khung giờ (`start_time` – `end_time`), danh mục màu sắc (`Category`).
- **Tìm kiếm & Lọc đa điều kiện:** Tìm theo từ khóa, lọc theo trạng thái chỉnh sửa (`edited` / `unedited`), mức ưu tiên, Story Points, ngày (`filter_date`), danh mục và sắp xếp (`position`, mới nhất, hạn chót, ưu tiên, A–Z).
- **Lịch sử & Nhật ký theo ngày:** Xem lịch sử chỉnh sửa từng phiên bản (`TaskHistory`: diff trước/sau, số lần sửa) và thống kê công việc theo ngày (`GET /api/tasks/by-date`).
- **Streak Tracker (UTC+7):** Tính chuỗi ngày hoàn thành liên tiếp (`streak`, `best_streak`, `today_completed`) theo múi giờ địa phương (`tz_offset`).
- **Trung tâm thông báo (`NotificationCenter`):** Tự động tổng hợp nhắc việc sắp đến hạn trong 48 giờ (`task_due_soon`) và công việc quá hạn (`task_overdue`) không trùng lặp (`dedupe_key`), hiển thị số chưa đọc và đánh dấu đã đọc (`PATCH /api/notifications/read-all`), tôn trọng cấu hình `due_date_alerts`.

### 👥 3.3. Quản lý dự án nhóm & Agile / Scrum (`/projects`)
- **Không gian dự án & Phân quyền RBAC:** Tạo dự án nhóm, tra cứu email để mời thành viên với 3 vai trò: `owner` (toàn quyền), `member` (tạo/sửa/kéo thả task), `viewer` (chỉ xem).
- **5 chế độ xem trong chi tiết dự án:**
  1. **Board (Kanban 4 cột):** `To Do` (`todo`), `In Progress` (`in_progress`), `Done` (`done`), `Cancelled` (`cancelled`).
  2. **Backlog (kiểu Jira):** Quản lý Sprints (`planned`, `active`, `completed`), kéo-gán task vào Sprint hoặc Backlog.
  3. **Burndown Chart:** Biểu đồ đa chế độ (`Line`, `Bar`, `Pie`) theo số lượng Task hoặc Story Points, kèm bảng phân rã công việc chưa hoàn thành / đã hoàn thành.
  4. **Members:** Quản lý thành viên và vai trò.
  5. **Activity Feed:** Theo dõi nhật ký thao tác tạo/sửa/bình luận theo thời gian thực.

### 🛡️ 3.4. Cổng quản trị hệ thống (`/admin/*`)
- **Admin Dashboard (`/admin/dashboard`):** Thống kê tổng quan (`totalUsers`, `totalTasks`, `doneTasks`, `overdueTasks`, `newUsersToday`), biểu đồ hoạt động 7 ngày, phân bổ theo trạng thái/ưu tiên/danh mục và phân rã hình thức đăng nhập (`authBreakdown`: Google vs Email).
- **Quản lý người dùng (`/admin/users`):** Tìm kiếm, lọc theo vai trò (`all`, `admin`, `user`) và trạng thái hoạt động, khóa/mở khóa, đổi vai trò, đặt lại mật khẩu user, xóa tài khoản.
- **Quản lý nhiệm vụ (`/admin/tasks`):** Chế độ xem nhóm theo từng người dùng hoặc bảng danh sách phẳng, lọc/tìm kiếm và chỉnh sửa/xóa nhiệm vụ.
- **Giám sát hệ thống (`/admin/system`):** Tình trạng kết nối MySQL, uptime máy chủ, RAM Heap, đếm thực thể CSDL, xuất file sao lưu JSON toàn hệ thống và dọn dẹp tác vụ đã hủy (`POST /api/admin/cleanup`).

### 🎨 3.5. Cá nhân hóa giao diện & Đa ngôn ngữ
- **Chế độ giao diện:** Chuyển đổi mượt mà giữa **Sáng (Light)**, **Tối (Dark)** và **Theo hệ thống (System)** với hiệu ứng chuyển cảnh ripple.
- **Đa ngôn ngữ toàn app (16 ngôn ngữ):** Hỗ trợ Tiếng Việt (`vi`), English (`en`), 日本語 (`ja`), 한국어 (`ko`), 中文 (`zh`), Français (`fr`), Deutsch (`de`), Español (`es`), Português (`pt`), Italiano (`it`), Русский (`ru`), ไทย (`th`), Bahasa Indonesia (`id`), हिन्दी (`hi`), العربية (`ar`), Nederlands (`nl`) thông qua bộ từ điển `i18n.js` / `uiPhrases.js` / `appUiPhrases.js` và `GlobalTranslator`.

---

## 4. Kiến Trúc Công Nghệ & Tối Ưu Hóa Hiệu Năng

```mermaid
flowchart LR
    subgraph Client ["Client Layer (Vercel - React 19 + Vite 8)"]
        A["React 19 SPA"] --> B["React Router v7"]
        B --> C["Axios + AuthContext"]
        C --> D["Pure CSS Tokens + SVG Icons + i18n (16 langs)"]
    end

    subgraph Server ["Server Layer (Node.js & Express 5)"]
        E["Express REST API (69 Endpoints)"] --> F["JWT / Google OAuth Middleware"]
        E --> G["Sequelize ORM & Raw SQL Pool"]
        E --> H["Notification Service (In-app 48h Alerts)"]
        E --> I["SendGrid HTTP API (OTP 6-digit Email)"]
    end

    subgraph Database ["Data Layer (MySQL 8.0)"]
        J[("MySQL Database")]
        K["B-Tree Indexes:<br>tasks(user_id, status, due_date)<br>comments(task_id)<br>task_histories(task_id)<br>notifications(user_id, dedupe_key)"]
    end

    Client -- HTTPS / JSON --> Server
    Server -- Connection Pool / SSL --> Database
```

### ⚡ Các tối ưu hóa đã triển khai:
1. **Chỉ mục B-Tree cơ sở dữ liệu:** Đánh index cho `tasks`, `comments`, `task_histories`, `projects`, `notifications` để tối ưu truy vấn lọc theo trạng thái, hạn hoàn thành và thông báo chưa đọc.
2. **In-Memory Auth User Cache:** Giảm truy vấn lặp lại vào bảng `users` ở middleware xác thực (`AUTH_USER_CACHE_TTL_MS`).
3. **Code-splitting & Lazy Loading:** Vite 8 chia nhỏ chunk theo từng trang/modal (`Dashboard`, `ProjectDetailPage`, `BurndownChart`, `AdminDashboard`, ...).
4. **Deduplication thông báo:** Dùng `dedupe_key` kết hợp `bulkCreate(..., { ignoreDuplicates: true })` để tránh tạo trùng lặp thông báo nhắc hạn.

---

## 5. Hệ Thống Kiểm Thử & Đảm Bảo Chất Lượng (QA/QC)

- 📊 **Hồ sơ kiểm thử:** Bộ test case chi tiết theo phân hệ (Auth, Tasks, Projects, Admin) kèm ma trận truy xuất nguồn gốc (RTM), nhật ký lịch sử qua từng phiên bản và sổ theo dõi lỗi (`BUG-01`, `NOTE-01`).
- 📁 **Tài liệu trong thư mục `tests/`:**
  - [tests/README.md](./tests/README.md): Kế hoạch kiểm thử tổng thể & Ma trận RTM.
  - [tests/test-history.md](./tests/test-history.md): Nhật ký tiến hóa test case (`v1.0` → `v1.4`) và Defect Log (`BUG-01`, `NOTE-01`).
  - [tests/testcase-auth.md](./tests/testcase-auth.md): Kịch bản kiểm thử Xác thực, Phiên làm việc và Bảo mật.
  - [tests/testcase-tasks.md](./tests/testcase-tasks.md): Kịch bản kiểm thử Nhiệm vụ cá nhân, Danh mục, Streak và Bộ lọc.
  - [tests/testcase-projects.md](./tests/testcase-projects.md): Kịch bản kiểm thử Dự án nhóm, Sprints và Bảng Kanban.
  - [tests/testcase-admin.md](./tests/testcase-admin.md): Kịch bản kiểm thử Quản trị hệ thống (có đánh dấu trạng thái các ca cũ).
  - [tests/todo-api.postman_collection.json](./tests/todo-api.postman_collection.json): Bộ kịch bản kiểm thử API tự động Postman Collection v2.1.
  - [tests/BaoCao_TestCase_TaskFlow.xlsx](./tests/BaoCao_TestCase_TaskFlow.xlsx) & [tests/BaoCao_KiemThu_TaskFlow.docx](./tests/BaoCao_KiemThu_TaskFlow.docx): Báo cáo tổng hợp Excel và Word nộp đồ án.

---

## 6. Cấu Trúc Thư Mục Dự Án

```plaintext
PROJECT-TT/
├── client/                         # Mã nguồn Frontend (React 19 + Vite 8)
│   ├── public/                     # Tài nguyên tĩnh, favicon, assets
│   ├── scripts/                    # Script chuẩn bị deploy Vercel (prepare-vercel.mjs)
│   ├── src/
│   │   ├── admin/                  # Giao diện Quản trị viên (/admin/*)
│   │   │   ├── components/         # AdminLayout, AccountSettingsModal, ConfirmModal
│   │   │   ├── context/            # AdminAuthContext
│   │   │   ├── pages/              # AdminDashboard, UsersPage, TasksPage, SystemPage
│   │   │   └── services/           # api.js (Admin Axios client)
│   │   ├── components/             # Thành phần dùng chung (DateInput, OtpInput, GlobalTranslator, LanguageSelector, Icons, ModalOverlay)
│   │   ├── config/                 # Cấu hình API Base & Bộ từ điển đa ngôn ngữ (i18n.js, appUiPhrases.js, uiPhrases.js)
│   │   ├── user/                   # Giao diện Người dùng cuối
│   │   │   ├── components/         # Sidebar, NotificationCenter, TaskModal, BurndownChart, TaskHistoryModal, ...
│   │   │   ├── context/            # AuthContext
│   │   │   ├── pages/              # Dashboard, Login, Register, ForgotPassword, ResetPassword, ProjectsPage, ProjectDetailPage
│   │   │   └── services/           # api.js, projectService.js
│   │   ├── App.jsx                 # Bộ định tuyến chính
│   │   └── main.jsx                # Điểm khởi chạy React DOM
│   └── package.json
├── server/                         # Mã nguồn Backend (Node.js + Express 5)
│   ├── config/                     # database.js, dbConfig.js, ensureSchema.js, envCheck.js, corsOrigins.js, passport.js, authUserCache.js
│   ├── controllers/                # authController, taskController, commentController, projectController, notificationController, adminController
│   ├── middleware/                 # authMiddleware.js (JWT & Admin RBAC)
│   ├── models/                     # User, Task, Category, Project, ProjectMember, Sprint, Comment, TaskHistory, ActivityLog, Notification
│   ├── routes/                     # authRoutes, taskRoutes, projectRoutes, notificationRoutes, adminRoutes
│   ├── scripts/                    # test-smtp.js (script CLI kiểm tra SendGrid API)
│   ├── services/                   # emailService.js (SendGrid HTTP API cho OTP / Reset Password / Test Email)
│   ├── app.js                      # Cấu hình Express, Helmet, CORS, Rate Limiter, Swagger (dev)
│   ├── server.js                   # Điểm khởi chạy server & khởi tạo schema/admin
│   ├── .env.example                # Mẫu biến môi trường (không chứa bí mật thật)
│   └── package.json
├── docs/                           # Tài liệu phân tích & thiết kế hệ thống
│   ├── README.md
│   ├── dac-ta-yeu-cau-va-thiet-ke.md
│   └── DeCuong_DoAnThucTap_processing.docx
├── tests/                          # Bộ hồ sơ kiểm thử QA/QC & Postman Collection
├── render.yaml                     # Cấu hình triển khai Backend trên Render
└── README.md                       # Tài liệu tổng quan dự án
```

---

## 7. Hướng Dẫn Cài Đặt & Khởi Chạy Môi Trường Local

### ⚙️ Yêu cầu môi trường tối thiểu
- **Node.js:** Phiên bản 18.x trở lên (khuyên dùng Node 20/22 LTS).
- **MySQL:** Phiên bản 8.0 trở lên (Port mặc định `3306`).
- **Trình quản lý gói:** `npm` (đi kèm Node.js).

### Bước 1: Tải mã nguồn về máy
```bash
git clone https://github.com/yesaduck/DATT-QLCN.git
cd DATT-QLCN
```

### Bước 2: Thiết lập Cơ sở dữ liệu MySQL
Khởi động dịch vụ MySQL trên máy (`localhost:3306`). Khi chạy ở `NODE_ENV=development`, server sẽ tự tạo database `task_manager_db` nếu chưa tồn tại (hoặc bạn có thể tạo trước bằng SQL):
```sql
CREATE DATABASE IF NOT EXISTS task_manager_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Bước 3: Cài đặt và cấu hình Backend (`server/`)
1. Cài đặt dependencies:
   ```bash
   cd server
   npm install
   ```
2. Tạo file `server/.env` từ `server/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Chỉnh các thông số trong `server/.env` phù hợp máy local (không đưa mật khẩu hay API key thật lên Git):
   ```env
   PORT=3000
   NODE_ENV=development

   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASS=your_mysql_password
   DB_NAME=task_manager_db
   DB_SSL=false

   JWT_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_jwt_refresh_secret
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d

   CLIENT_URL=http://localhost:5173

   ADMIN_DEFAULT_EMAIL=admin@taskmanager.com
   ADMIN_DEFAULT_PASSWORD=your_admin_password

   # Tùy chọn nếu muốn gửi OTP qua SendGrid thật (nếu bỏ trống sẽ dùng devResetUrl khi quên mật khẩu):
   # SENDGRID_API_KEY=your_sendgrid_api_key
   # SENDGRID_FROM_EMAIL=your_verified_sender_email
   ```
4. Khởi chạy Backend:
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:3000`
   - Health check: `http://localhost:3000/api/health`
   - Swagger UI *(chỉ bật khi `NODE_ENV !== 'production'`)*: `http://localhost:3000/api/docs`

### Bước 4: Cài đặt, chạy & build Frontend (`client/`)
1. Mở một cửa sổ dòng lệnh mới, cài đặt dependencies và chạy dev server:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   - Ứng dụng web chạy tại: `http://localhost:5173`
2. Kiểm tra bản dựng production:
   ```bash
   npm run build
   ```

### Khởi chạy nhanh bằng 2 cửa sổ PowerShell (Windows)
- **Terminal 1 — Backend:** `Set-Location .\server; npm run dev`
- **Terminal 2 — Frontend:** `Set-Location .\client; npm run dev`

---

## 8. Danh Mục API Backend (69 Endpoints)

Hệ thống cung cấp **69 RESTful API endpoints** dưới tiền tố `/api/*` *(ngoài ra có `GET /api/docs` phục vụ Swagger UI ở môi trường dev khi `NODE_ENV !== 'production'`)*.

### 8.1. Hệ thống (`server/app.js` – 1 Endpoint)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `GET` | `/api/health` | Kiểm tra trạng thái hoạt động máy chủ | Công khai |

### 8.2. Xác thực & Tài khoản (`/api/auth` – 19 Endpoints)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `POST` | `/api/auth/register` | Đăng ký tài khoản mới (validate mật khẩu mạnh) | Công khai |
| `POST` | `/api/auth/login` | Đăng nhập (User & Admin), cấp JWT + Refresh Cookie | Công khai |
| `POST` | `/api/auth/admin-login` | Đăng nhập dành riêng cho tài khoản `admin` | Công khai |
| `POST` | `/api/auth/refresh` | Làm mới Access Token cho người dùng | Refresh Cookie |
| `POST` | `/api/auth/admin-refresh` | Làm mới Access Token cho Admin | Refresh Cookie |
| `POST` | `/api/auth/logout` | Đăng xuất và xóa Refresh Token Cookie | Công khai |
| `POST` | `/api/auth/send-otp` | Gửi mã OTP 6 chữ số tới email | Công khai |
| `POST` | `/api/auth/forgot-password` | Yêu cầu OTP quên mật khẩu (hoặc trả `devResetUrl` nếu chưa cấu hình SendGrid) | Công khai |
| `POST` | `/api/auth/reset-password` | Đặt lại mật khẩu bằng OTP 6 chữ số hoặc reset token | Công khai |
| `GET` | `/api/auth/google` | Khởi tạo luồng đăng nhập Google OAuth 2.0 | Công khai |
| `GET` | `/api/auth/google/callback` | Callback xử lý kết quả từ Google OAuth 2.0 | Công khai |
| `POST` | `/api/auth/google-firebase` | Đăng nhập / đồng bộ tài khoản qua Google Firebase token | Công khai |
| `GET` | `/api/auth/me` | Lấy thông tin người dùng đang đăng nhập | Bearer JWT |
| `PUT` | `/api/auth/profile` | Cập nhật thông tin hồ sơ & tùy chọn thông báo | Bearer JWT |
| `POST` | `/api/auth/avatar` | Tải lên ảnh đại diện (tối đa 5MB) | Bearer JWT |
| `DELETE` | `/api/auth/avatar` | Xóa ảnh đại diện hiện tại | Bearer JWT |
| `POST` | `/api/auth/send-change-password-otp` | Gửi OTP xác nhận trước khi đổi mật khẩu | Bearer JWT |
| `POST` | `/api/auth/change-password` | Đổi mật khẩu (kèm OTP 6 chữ số & mật khẩu hiện tại) | Bearer JWT |
| `GET` | `/api/auth/sessions` | Xem thông tin phiên đăng nhập hiện tại | Bearer JWT |

### 8.3. Nhiệm vụ, Danh mục & Bình luận (`/api/tasks` – 19 Endpoints)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `GET` | `/api/tasks/dashboard` | Lấy tổng hợp dữ liệu bảng điều khiển & thống kê cá nhân | Bearer JWT |
| `GET` | `/api/tasks/stats` | Lấy thống kê nhiệm vụ & Streak theo `tz_offset` | Bearer JWT |
| `GET` | `/api/tasks/by-date` | Thống kê/tra cứu nhiệm vụ theo ngày | Bearer JWT |
| `PATCH` | `/api/tasks/reorder` | Lưu thứ tự sắp xếp dọc các task sau khi kéo-thả | Bearer JWT |
| `GET` | `/api/tasks/categories` | Lấy danh sách danh mục của người dùng | Bearer JWT |
| `POST` | `/api/tasks/categories` | Tạo danh mục mới (tên, màu, icon) | Bearer JWT |
| `DELETE` | `/api/tasks/categories/:id` | Xóa danh mục (giữ nguyên task, đặt `category_id = null`) | Bearer JWT |
| `GET` | `/api/tasks` | Lấy danh sách nhiệm vụ (tìm kiếm, lọc, phân trang) | Bearer JWT |
| `POST` | `/api/tasks` | Tạo mới nhiệm vụ | Bearer JWT |
| `GET` | `/api/tasks/:id` | Xem chi tiết một nhiệm vụ | Bearer JWT |
| `GET` | `/api/tasks/:id/history` | Xem lịch sử các phiên bản chỉnh sửa của nhiệm vụ | Bearer JWT |
| `PUT` | `/api/tasks/:id` | Cập nhật thông tin nhiệm vụ & ghi `TaskHistory` | Bearer JWT |
| `DELETE` | `/api/tasks/:id` | Xóa nhiệm vụ | Bearer JWT |
| `PATCH` | `/api/tasks/:id/status` | Cập nhật nhanh trạng thái (`todo`, `in_progress`, `done`, `cancelled`) | Bearer JWT |
| `GET` | `/api/tasks/:id/comments` | Lấy danh sách bình luận của nhiệm vụ | Bearer JWT |
| `POST` | `/api/tasks/:id/comments` | Thêm bình luận mới vào nhiệm vụ | Bearer JWT |
| `PUT` | `/api/tasks/:id/comments/:commentId` | Chỉnh sửa bình luận của chính mình | Bearer JWT |
| `DELETE` | `/api/tasks/:id/comments/:commentId` | Xóa bình luận | Bearer JWT |
| `GET` | `/api/tasks/:id/activity` | Xem nhật ký hoạt động của nhiệm vụ | Bearer JWT |

### 8.4. Dự án nhóm, Thành viên & Sprints (`/api/projects` – 15 Endpoints)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `GET` | `/api/projects` | Lấy danh sách dự án người dùng sở hữu hoặc tham gia | Bearer JWT |
| `POST` | `/api/projects` | Tạo dự án nhóm mới (tự gán vai trò `owner`) | Bearer JWT |
| `GET` | `/api/projects/:id` | Lấy chi tiết dự án, thành viên & sprints đang mở | Member+ |
| `PUT` | `/api/projects/:id` | Cập nhật thông tin dự án | Owner / Member |
| `DELETE` | `/api/projects/:id` | Xóa dự án | Owner |
| `GET` | `/api/projects/:id/lookup-user` | Tra cứu tài khoản theo email trước khi mời vào dự án | Owner |
| `POST` | `/api/projects/:id/members` | Thêm thành viên vào dự án (`member` / `viewer`) | Owner |
| `PUT` | `/api/projects/:id/members/:userId` | Cập nhật vai trò thành viên | Owner |
| `DELETE` | `/api/projects/:id/members/:userId` | Xóa thành viên khỏi dự án | Owner |
| `GET` | `/api/projects/:id/tasks` | Lấy danh sách nhiệm vụ trong dự án | Member+ |
| `GET` | `/api/projects/:id/activity` | Lấy nhật ký hoạt động toàn dự án | Member+ |
| `GET` | `/api/projects/:id/sprints` | Lấy danh sách Sprints của dự án | Member+ |
| `POST` | `/api/projects/:id/sprints` | Tạo mới Sprint trong dự án | Owner / Member |
| `PUT` | `/api/projects/:id/sprints/:sprintId` | Cập nhật trạng thái/thông tin Sprint | Owner / Member |
| `DELETE` | `/api/projects/:id/sprints/:sprintId` | Xóa Sprint | Owner / Member |

### 8.5. Trung tâm thông báo (`/api/notifications` – 2 Endpoints)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `GET` | `/api/notifications` | Đồng bộ & lấy danh sách thông báo nhắc hạn (`tz_offset`), `unreadCount` | Bearer JWT |
| `PATCH` | `/api/notifications/read-all` | Đánh dấu toàn bộ thông báo của người dùng là đã đọc | Bearer JWT |

### 8.6. Quản trị hệ thống (`/api/admin` – 13 Endpoints)
| Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Xác thực |
|:---:|---|---|:---:|
| `GET` | `/api/admin/stats` | Thống kê toàn hệ thống (users, tasks, 7 ngày, `authBreakdown`) | Admin Role |
| `GET` | `/api/admin/system` | Giám sát tình trạng MySQL, uptime, RAM Heap, đếm bản ghi | Admin Role |
| `POST` | `/api/admin/cleanup` | Xóa vĩnh viễn các nhiệm vụ có trạng thái `cancelled` | Admin Role |
| `POST` | `/api/admin/test-email` | Kiểm tra kết nối và gửi email thử qua SendGrid API | Admin Role |
| `GET` | `/api/admin/users` | Lấy danh sách người dùng (hỗ trợ `search`, `role`, `is_active`, phân trang) | Admin Role |
| `GET` | `/api/admin/users/:id` | Xem chi tiết thông tin một người dùng & task kèm theo | Admin Role |
| `PUT` | `/api/admin/users/:id` | Cập nhật tên hoặc khóa/mở khóa tài khoản người dùng | Admin Role |
| `PUT` | `/api/admin/users/:id/reset-password` | Admin đặt lại mật khẩu cho người dùng | Admin Role |
| `PUT` | `/api/admin/users/:id/role` | Thay đổi vai trò người dùng (`admin` / `user`) | Admin Role |
| `DELETE` | `/api/admin/users/:id` | Xóa tài khoản người dùng | Admin Role |
| `GET` | `/api/admin/tasks` | Lấy danh sách toàn bộ nhiệm vụ trong hệ thống | Admin Role |
| `PUT` | `/api/admin/tasks/:id` | Admin cập nhật nhiệm vụ bất kỳ | Admin Role |
| `DELETE` | `/api/admin/tasks/:id` | Admin xóa nhiệm vụ bất kỳ | Admin Role |

---

## 9. Quy Tắc Làm Việc Nhóm Trên Git (Git Flow)

1. **Bảo vệ nhánh `main`:** Nhánh `main` là nhánh phát hành chính thức, hạn chế commit trực tiếp khi chưa rà soát.
2. **Quy tắc phân chia nhánh làm việc:**
   - **Thiện (Backend):** `feature/api-tasks`, `feature/auth`, `feature/projects`
   - **Hòa (Frontend):** `feature/ui-tasks`, `feature/ui-login`, `feature/ui-kanban`
   - **Nhật (QA / Tester):** `test/api-cases`, `docs/report`
3. **Quy chuẩn thông điệp Commit (Conventional Commits):**
   - `feat(...)`: Phát triển tính năng mới.
   - `fix(...)`: Sửa lỗi phát hiện được từ kiểm thử.
   - `test(...)`: Bổ sung, điều chỉnh kịch bản kiểm thử (Test cases / Postman).
   - `docs(...)`: Cập nhật tài liệu kỹ thuật, README, báo cáo.
   - `perf(...)`: Cải tiến hiệu năng truy vấn, chỉ mục CSDL.
   - `chore(...)`: Cập nhật thư viện, cấu hình môi trường, dọn dẹp dự án.

---

## 10. Liên Hệ & Đóng Góp

Mọi ý kiến đóng góp hoặc thắc mắc liên quan đến dự án và tài liệu kiểm thử, vui lòng liên hệ đại diện nhóm:
- **Trưởng nhóm (Backend):** Nguyễn Phạm Quang Thiện ([GitHub](https://github.com/Thien1707))
- **Giao diện (Frontend):** Nguyễn Thái Khánh Hòa
- **Kiểm thử & Báo cáo (QA/Docs):** Nguyễn Hoàng Minh Nhật (MSSV: `2374802010363`)

---
*© 2026 Nhóm Đồ Án CNPM07 – Ngành Công nghệ Phần mềm, Khoa CNTT, Trường Đại học Văn Lang. Lưu hành nội bộ phục vụ học tập và nghiên cứu.*
