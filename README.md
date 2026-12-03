# 🚀 TaskFlow – Hệ Thống Quản Lý Nhiệm Vụ Cá Nhân & Dự Án Nhóm (Personal & Team Task Management)

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Demo-brightgreen?style=for-the-badge&logo=vercel)](https://to-do-list-khaki-alpha-95.vercel.app/dashboard)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%208-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Express 5](https://img.shields.io/badge/Backend-Express%205%20%7C%20Node.js-000000?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MySQL 8](https://img.shields.io/badge/Database-MySQL%208.0%20%7C%20Sequelize-4479A1?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![Tests Passing](https://img.shields.io/badge/QA%20Tests-56%20Cases%20Passed-success?style=for-the-badge&logo=postman)](https://github.com/yesaduck/DATT-QLCN/tree/test/api-cases/tests)

> **Khóa luận / Đồ án thực tập tốt nghiệp:** Kỹ thuật Phần mềm – Lớp **CNPM07** (Học kỳ HK261)  
> **Trường Đại học Văn Lang** – Khoa Công nghệ Thông tin  
> **Giảng viên hướng dẫn:** ThS. Trần Công Thanh  
> **Đơn vị thực tập:** Xưởng Phát triển Phần mềm  

---

## 🌐 Trải Nghiệm Trực Tuyến (Live Production Demo)

Hệ thống đã được đóng gói và triển khai thành công trên môi trường đám mây Vercel:

| Cổng truy cập | Đường dẫn trực tiếp | Mục đích sử dụng |
|---|---|---|
| 🖥️ **Bảng điều khiển người dùng (Dashboard)** | [**to-do-list-khaki-alpha-95.vercel.app/dashboard**](https://to-do-list-khaki-alpha-95.vercel.app/dashboard) | Không gian làm việc cá nhân, quản lý nhiệm vụ, chuỗi Streak |
| 🔑 **Đăng nhập người dùng** | [**to-do-list-khaki-alpha-95.vercel.app/login**](https://to-do-list-khaki-alpha-95.vercel.app/login) | Xác thực tài khoản thường hoặc đăng nhập nhanh bằng Google |
| 🛡️ **Cổng Quản trị viên (Admin Portal)** | [**to-do-list-khaki-alpha-95.vercel.app/admin/login**](https://to-do-list-khaki-alpha-95.vercel.app/admin/login) | Giám sát toàn hệ thống, quản lý người dùng, tác vụ bảo trì |

### 🔐 Tài khoản dùng thử (Demo Accounts)

| Phân quyền | Email | Mật khẩu | Phạm vi sử dụng |
|---|---|---|---|
| **Quản trị viên (Admin)** | `admin@taskmanager.com` | `Admin@123` | Quản trị toàn bộ dữ liệu người dùng, cấu hình hệ thống |
| **Người dùng (Member)** | `user@taskmanager.com` | `User@12345` | Trải nghiệm quản lý nhiệm vụ cá nhân và làm việc nhóm |

*(Hệ thống hỗ trợ tự động cấp phát tài khoản Admin mặc định khi khởi chạy cơ sở dữ liệu lần đầu).*

---

## 📑 Mục Lục
- [1. Giới thiệu tổng quan](#1-giới-thiệu-tổng-quan)
- [2. Đội ngũ phát triển & Phân công trách nhiệm](#2-đội-ngũ-phát-triển--phân-công-trách-nhiệm)
- [3. Tính năng cốt lõi của hệ thống](#3-tính-năng-cốt-lõi-của-hệ-thống)
- [4. Kiến trúc công nghệ & Tối ưu hóa hiệu năng](#4-kiến-trúc-công-nghệ--tối-ưu-hóa-hiệu-năng)
- [5. Hệ thống kiểm thử & Đảm bảo chất lượng (QA/QC)](#5-hệ-thống-kiểm-thử--đảm-bảo-chất-lượng-qaqc)
- [6. Cấu trúc thư mục dự án](#6-cấu-trúc-thư-mục-dự-án)
- [7. Hướng dẫn cài đặt & Khởi chạy môi trường Local](#7-hướng-dẫn-cài-đặt--khởi-chạy-môi-trường-local)
- [8. Danh mục API Backend (Endpoints)](#8-danh-mục-api-backend-endpoints)
- [9. Quy tắc làm việc nhóm trên Git (Git Flow)](#9-quy-tắc-làm-việc-nhóm-trên-git-git-flow)

---

## 1. Giới Thiệu Tổng Quan

**TaskFlow** là ứng dụng web quản lý năng suất toàn diện, giải quyết triệt để bài toán thất thoát thông tin, quản lý thời gian kém hiệu quả và đứt gãy kết nối trong các nhóm làm việc hiện nay.

Hệ thống kết hợp tinh hoa giữa phương pháp quản lý cá nhân hiện đại (**Todoist, TickTick**) và phương pháp điều phối dự án nhóm linh hoạt (**Agile / Scrum / Kanban như Trello, Jira**):
- **Cá nhân:** Giúp người dùng ghi chép việc cần làm nhanh chóng, phân loại theo danh mục/màu sắc, đặt mức độ ưu tiên, thiết lập hạn hoàn thành (deadline), theo dõi chuỗi duy trì năng suất (**Streak tracker**) và nhận thông báo nhắc nhở tự động qua Email.
- **Nhóm dự án:** Hỗ trợ tạo không gian làm việc chung, quản lý thành viên phân cấp quyền (`Owner`, `Manager`, `Member`, `Viewer`), phân chia các kỳ làm việc (**Sprints**), kéo thả trạng thái trên bảng **Kanban**, và biểu đồ **Burndown Chart** đo lường tiến độ bàn giao.
- **Quản trị hệ thống:** Cung cấp Dashboard đo lường chỉ số tài nguyên, quản lý danh sách tài khoản theo vai trò, thống kê phân phối công việc và kích hoạt dọn dẹp dữ liệu rác.

---

## 2. Đội Ngũ Phát Triển & Phân Công Trách Nhiệm

Dự án được xây dựng và hoàn thiện bởi nhóm sinh viên thuộc ngành Kỹ thuật Phần mềm (Khoa CNTT – ĐH Văn Lang):

| Thành viên | Vai trò phụ trách | Trách nhiệm chính trong dự án |
|---|---|---|
| **Nguyễn Phạm Quang Thiện**<br>*(Leader)* | **Backend & Database Architect** | - Thiết kế kiến trúc CSDL quan hệ MySQL, tối ưu chỉ mục B-Tree.<br>- Phát triển toàn bộ RESTful API (Express 5, Sequelize ORM).<br>- Xây dựng cơ chế xác thực JWT, Google OAuth 2.0, phân quyền RBAC.<br>- Tự động hóa gửi mail thông báo định kỳ với Node-cron & Nodemailer.<br>- Triển khai máy chủ backend và đồng bộ cơ sở dữ liệu cloud. |
| **Nguyễn Thái Khánh Hòa** | **Frontend & UI/UX Engineer** | - Xây dựng giao diện Single Page Application (React 19 + Vite 8).<br>- Thiết kế hệ thống theme hiện đại, tối ưu trải nghiệm người dùng (UX).<br>- Phát triển bảng Kanban kéo thả, biểu đồ Burndown Chart trực quan.<br>- Xử lý luồng Client Authentication, State Management và responsive.<br>- Đóng gói và phát hành bản dựng ứng dụng lên nền tảng Vercel. |
| **Nguyễn Hoàng Minh Nhật**<br>*(MSSV: 2374802010363)* | **QA / Tester & Technical Documenter** | - Lập kế hoạch kiểm thử tổng thể (**Master Test Plan**) và ma trận RTM.<br>- Soạn thảo và thực thi **56 Test Cases** toàn diện (Auth, Tasks, Projects, Admin).<br>- Tự động hóa kiểm thử API bằng **Postman Collection v2.1** và NodeJS battery.<br>- Duy trì nhật ký tiến hóa kiểm thử (**Date Added History**) qua từng phiên bản.<br>- Biên tập báo cáo chuẩn học thuật ĐH Văn Lang dạng **Word (.docx)** và **Excel (.xlsx)**. |

---

## 3. Tính Năng Cốt Lõi Của Hệ Thống

### 👤 3.1. Xác thực & Bảo mật người dùng (Authentication & Security)
- **Đăng ký & Đăng nhập bảo mật:** Xác thực kép qua JWT Access Token và Refresh Token; mã hóa mật khẩu một chiều bằng thuật toán `bcryptjs`.
- **Đăng nhập Google OAuth 2.0:** Đồng bộ thông tin danh tính Google trực tiếp vào bảng `users` trong MySQL.
- **Chính sách mật khẩu nâng cao:** Bắt buộc mật khẩu có độ dài tối thiểu 8 ký tự, chứa cả chữ cái, chữ số và ký tự đặc biệt.
- **Khôi phục mật khẩu thông minh:** Tự động gửi email đặt lại mật khẩu với liên kết bảo mật có thời hạn; hỗ trợ cơ chế fallback `devResetUrl` khi máy chủ dev chưa kết nối dịch vụ SMTP.
- **Hồ sơ cá nhân & Ảnh đại diện:** Cho phép cập nhật thông tin cá nhân và tải lên ảnh đại diện (hỗ trợ file dung lượng lên tới 5MB).

### 📋 3.2. Không gian quản lý nhiệm vụ cá nhân (Personal Task Flow)
- **CRUD nhiệm vụ toàn diện:** Thêm mới, chỉnh sửa, đánh dấu hoàn thành (toggle), xóa nhiệm vụ.
- **Phân loại đa chiều:** Gán danh mục tùy biến màu sắc, thiết lập độ ưu tiên (Thấp, Trung bình, Cao), ngày đến hạn (Due Date).
- **Bộ lọc & Tìm kiếm thông minh:** Tìm kiếm từ khóa thời gian thực; lọc theo thời gian (`today`, `week`, `month`, `overdue`), lọc theo trạng thái và theo danh mục.
- **Cơ chế Streak Tracker (Chuỗi ngày chăm chỉ):** Tính toán chuỗi ngày hoàn thành công việc liên tục theo chuẩn GitHub/Todoist, tự động bù trừ múi giờ cục bộ (`tz_offset`, hỗ trợ chuẩn múi giờ Việt Nam UTC+7).
- **Trung tâm thông báo:** Lưu nhắc việc đến hạn trong 48 giờ và công việc quá hạn; hiển thị số chưa đọc, rung chuông nhẹ và đánh dấu đã đọc khi mở danh sách. Tôn trọng tùy chọn `due_date_alerts`.
- **Lịch sử thay đổi (Audit Log) & Bình luận:** Lưu vết mọi thao tác chỉnh sửa nhiệm vụ và cho phép đính kèm ghi chú/bình luận trao đổi.

### 👥 3.3. Quản lý dự án nhóm & Phương pháp Agile (Team Projects & Kanban)
- **Không gian dự án (Workspaces):** Tạo dự án nhóm, mời cộng tác viên qua địa chỉ email.
- **Phân cấp vai trò rõ ràng:** `Owner` (Chủ dự án), `Manager` (Quản lý), `Member` (Thành viên thực thi), `Viewer` (Chỉ xem).
- **Quản lý chu kỳ phát triển (Sprints):** Lập kế hoạch theo kỳ Sprint có ngày bắt đầu, ngày kết thúc và mục tiêu cụ thể.
- **Bảng Kanban trực quan:** Phân chia trạng thái công việc (`To Do`, `In Progress`, `Review`, `Done`), cập nhật tiến độ tức thì.
- **Biểu đồ Burndown Chart:** Trực quan hóa tốc độ đốt cháy khối lượng công việc thực tế so với lộ trình lý tưởng.

### 🛡️ 3.4. Cổng quản trị hệ thống toàn diện (Admin Portal)
- **Bảng điều khiển quản trị (Admin Dashboard):** Báo cáo số liệu thống kê thời gian thực về người dùng, nhiệm vụ, dự án và tỷ lệ hoàn thành.
- **Quản lý tài khoản người dùng:** Tra cứu, lọc theo vai trò (`all`, `admin`, `user`), xem chi tiết hoạt động, khóa/mở khóa tài khoản.
- **Bộ công cụ bảo trì hệ thống:** Dọn dẹp dữ liệu rác định kỳ (Task cleanup), kích hoạt thủ công tiến trình gửi email nhắc việc, kiểm tra đường truyền SMTP mail server.

---

## 4. Kiến Trúc Công Nghệ & Tối Ưu Hóa Hiệu Năng

```mermaid
flowchart LR
    subgraph Client ["Client Layer (Vercel)"]
        A["React 19 SPA"] --> B["React Router v7"]
        B --> C["Axios Interceptor"]
        C --> D["Tailwind CSS + Lucide Icons"]
    end

    subgraph Server ["Server Layer (Node.js & Express 5)"]
        E["Express REST API"] --> F["JWT / Google OAuth Middleware"]
        E --> G["Sequelize ORM & raw pool"]
        E --> H["Cron Job Scheduler (Nhắc việc)"]
        E --> I["Nodemailer (SMTP Service)"]
    end

    subgraph Database ["Data Layer (MySQL 8.0)"]
        J[("MySQL Database")]
        K["B-Tree Indexes:<br>tasks(user_id, status, due_date)<br>comments(task_id)<br>task_histories(task_id)<br>projects(owner_id)"]
    end

    Client -- HTTPS / JSON --> Server
    Server -- Connection Pool / SSL --> Database
```

### ⚡ Các cải tiến tối ưu hóa hiệu năng nổi bật (Performance Tuning):
1. **Chỉ mục B-Tree cơ sở dữ liệu:** Giảm thời gian quét bảng từ $O(N)$ xuống $O(\log N)$ trên các truy vấn lọc nhiệm vụ người dùng theo trạng thái và hạn hoàn thành.
2. **In-Flight API Deduplication:** Loại bỏ hiện tượng gửi trùng lặp các yêu cầu GET trong cùng một chu kỳ render ở phía client.
3. **Database Connection Pool Tuning:** Cấu hình giới hạn kết nối đồng thời hợp lý, tái sử dụng socket và giảm thiểu độ trễ kết nối.
4. **Code-splitting & Bundle Optimization:** Áp dụng lazy-loading trên Vite 8, giúp giảm dung lượng gói tải ban đầu và đẩy tốc độ hiển thị trang đầu (FCP) dưới 0.8 giây.

---

## 5. Hệ Thống Kiểm Thử & Đảm Bảo Chất Lượng (QA/QC)

Toàn bộ hệ thống kiểm thử được thiết kế và thực thi nghiêm ngặt theo quy chuẩn công nghiệp và hướng dẫn của Trường ĐH Văn Lang:

- 📊 **Quy mô:** **56 Test Cases** chi tiết, bao phủ 100% các luồng nghiệp vụ chính và các trường hợp biên (edge cases / negative tests).
- 📅 **Cơ chế Lịch sử Kiểm thử (Test Evolution Log):** Mọi test case đều được định danh mã số, phân loại độ ưu tiên, ghi nhận chính xác **Ngày thêm (Date Added)** và **Ngày kiểm thử (Test Date)** qua các đợt phát hành mã nguồn:
  - `v1.0 (10/11/2026)`: Thiết lập 35 kịch bản nền tảng (Auth, CRUD Tasks, Projects, Admin).
  - `v1.1 (17/11/2026)`: Mở rộng 15 kịch bản kiểm thử bảo mật nâng cao và các luồng ngoại lệ.
  - `v1.2 (19/11/2026)`: Bổ sung kịch bản kiểm tra độ phức tạp mật khẩu, giới hạn avatar 5MB và thuật toán Streak bù trừ múi giờ.
  - `v1.3 (29/11/2026)`: Bổ sung kịch bản lọc quản trị viên (`role=all`), liên kết khôi phục dự phòng (`devResetUrl`) và đồng bộ Google OAuth.
- 📁 **Hồ sơ kiểm thử bàn giao trong thư mục `tests/`:**
  - [**tests/README.md**](file:///tests/README.md): Kế hoạch kiểm thử tổng thể & Ma trận truy xuất nguồn gốc (RTM).
  - [**tests/test-history.md**](file:///tests/test-history.md): Nhật ký tiến hóa test cases và Sổ theo dõi lỗi (Defect Log BUG-01, NOTE-01).
  - [**tests/testcase-auth.md**](file:///tests/testcase-auth.md): 21 Test cases Xác thực, Phiên làm việc và Bảo mật.
  - [**tests/testcase-tasks.md**](file:///tests/testcase-tasks.md): 16 Test cases Quản lý nhiệm vụ, Danh mục, Streak và Bộ lọc.
  - [**tests/testcase-projects.md**](file:///tests/testcase-projects.md): 8 Test cases Dự án nhóm, Sprints và Bảng Kanban.
  - [**tests/testcase-admin.md**](file:///tests/testcase-admin.md): 11 Test cases Thống kê hệ thống, Quản trị người dùng và Dọn dẹp dữ liệu.
  - [**tests/todo-api.postman_collection.json**](file:///tests/todo-api.postman_collection.json): Bộ kịch bản kiểm thử API tự động trên Postman v2.1 với 100% assertion tự động.
  - [**tests/BaoCao_TestCase_TaskFlow.xlsx**](file:///tests/BaoCao_TestCase_TaskFlow.xlsx): Bảng tính Excel 6 sheet định dạng bảng màu chuyên nghiệp.
  - [**tests/BaoCao_KiemThu_TaskFlow.docx**](file:///tests/BaoCao_KiemThu_TaskFlow.docx): Báo cáo kết quả kiểm thử học thuật chuẩn mẫu ĐH Văn Lang.

---

## 6. Cấu Trúc Thư Mục Dự Án

```plaintext
PROJECT-TT/
├── client/                     # Mã nguồn Frontend (React 19 + Vite 8)
│   ├── public/                 # Tài nguyên tĩnh, favicon, assets
│   ├── src/
│   │   ├── admin/              # Giao diện & nghiệp vụ dành riêng cho Quản trị viên
│   │   │   ├── components/     # Admin Layout, modals, header
│   │   │   ├── context/        # AdminAuthContext (quản lý trạng thái phiên admin)
│   │   │   ├── pages/          # AdminDashboard, UsersPage, TasksPage, SystemPage
│   │   │   └── services/       # adminApiService gọi API quản trị
│   │   ├── user/               # Giao diện & nghiệp vụ người dùng cuối
│   │   │   ├── components/     # Sidebar, NotificationCenter, TaskModal, BurndownChart, HistoryModal
│   │   │   ├── context/        # AuthContext (quản lý phiên đăng nhập user)
│   │   │   ├── pages/          # Dashboard, Login, Register, ForgotPassword, Projects
│   │   │   └── services/       # api.js, projectService.js
│   │   ├── App.jsx             # Bộ định tuyến cấp cao (Routing Hub)
│   │   └── main.jsx            # Điểm khởi chạy React DOM
│   ├── package.json
│   └── vite.config.js
├── server/                     # Mã nguồn Backend (Node.js + Express 5)
│   ├── config/                 # Cấu hình Database Sequelize & kết nối MySQL
│   ├── controllers/            # Bộ điều khiển logic (auth, task, project, notification, admin)
│   ├── middleware/             # Middleware xác thực JWT, phân quyền, validate dữ liệu
│   ├── models/                 # Lược đồ thực thể CSDL (User, Task, Notification, Project, ...)
│   ├── routes/                 # Định tuyến API RESTful (/api/auth, /api/tasks, /api/notifications, ...)
│   ├── services/               # Dịch vụ gửi email, thuật toán Streak, scheduler
│   ├── server.js               # Điểm khởi chạy máy chủ Express
│   └── package.json
├── docs/                       # Tài liệu thiết kế & phân tích hệ thống
│   ├── dac-ta-yeu-cau-va-thiet-ke.md  # Đặc tả yêu cầu FR/NFR, BFD, DFD, ERD
│   └── DeCuong_DoAnThucTap_processing.docx # Đề cương luận văn tốt nghiệp
├── tests/                      # Bộ hồ sơ kiểm thử phần mềm toàn diện (QA Suite)
│   ├── README.md               # Kế hoạch kiểm thử & Ma trận RTM
│   ├── test-history.md         # Nhật ký tiến hóa test case qua các phiên bản
│   ├── testcase-auth.md        # 21 Test cases module Xác thực & Tài khoản
│   ├── testcase-tasks.md       # 16 Test cases module Nhiệm vụ cá nhân & Streak
│   ├── testcase-projects.md    # 8 Test cases module Dự án & Kanban
│   ├── testcase-admin.md       # 11 Test cases module Quản trị hệ thống
│   ├── todo-api.postman_collection.json # Kịch bản kiểm thử tự động Postman
│   ├── BaoCao_TestCase_TaskFlow.xlsx    # Bảng tổng hợp test cases bằng Excel
│   └── BaoCao_KiemThu_TaskFlow.docx    # Báo cáo kết quả kiểm thử bằng Word
└── README.md                   # Tài liệu tổng quan dự án (Tài liệu này)
```

---

## 7. Hướng Dẫn Cài Đặt & Khởi Chạy Môi Trường Local

### ⚙️ Yêu cầu môi trường tối thiểu
- **Node.js:** Phiên bản 18.x trở lên (khuyên dùng Node 20 LTS).
- **MySQL:** Phiên bản 8.0 trở lên.
- **Trình quản lý gói:** `npm` (đi kèm Node.js).

---

### Bước 1: Tải mã nguồn về máy
```bash
git clone https://github.com/yesaduck/DATT-QLCN.git
cd DATT-QLCN
```

---

### Bước 2: Thiết lập Cơ sở dữ liệu MySQL
1. Khởi động dịch vụ MySQL trên máy tính của bạn (Port mặc định: `3306`).
2. Tạo cơ sở dữ liệu mới mang tên `task_manager_db`:
```sql
CREATE DATABASE task_manager_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### Bước 3: Cài đặt và cấu hình Backend (Server)
1. Di chuyển vào thư mục `server/` và cài đặt dependencies:
```bash
cd server
npm install
```

2. Tạo file cấu hình môi trường `.env` từ file mẫu:
```bash
cp .env.example .env
```

3. Cập nhật các thông số kết nối trong file `server/.env`:
```env
PORT=3000
NODE_ENV=development

# Thông số kết nối MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=task_manager_db
DB_SSL=false

# Cấu hình mã khóa bảo mật JWT
JWT_SECRET=super_secret_jwt_key_2026
JWT_REFRESH_SECRET=super_secret_refresh_jwt_key_2026
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Địa chỉ Frontend kết nối
CLIENT_URL=http://localhost:5173

# Tài khoản Admin khởi tạo mặc định
ADMIN_DEFAULT_EMAIL=admin@taskmanager.com
ADMIN_DEFAULT_PASSWORD=Admin@123
```

4. Khởi chạy máy chủ Backend ở chế độ phát triển:
```bash
npm run dev
```
- Máy chủ sẽ lắng nghe tại: `http://localhost:3000`
- Tài liệu kiểm thử trực quan Swagger UI: `http://localhost:3000/api/docs`

---

### Bước 4: Cài đặt và khởi chạy Frontend (Client)
1. Mở một cửa sổ dòng lệnh mới, di chuyển vào thư mục `client/`:
```bash
cd client
npm install
```

2. Khởi chạy Vite Dev Server:
```bash
npm run dev
```
- Ứng dụng client sẽ hiển thị tại: `http://localhost:5173`

### Khởi chạy nhanh (2 cửa sổ terminal)

Từ thư mục gốc của dự án, mở **hai cửa sổ PowerShell**. Chạy mỗi lệnh trong một cửa sổ:

**Terminal 1 — Backend:**
```powershell
Set-Location .\server; npm run dev
```

**Terminal 2 — Frontend:**
```powershell
Set-Location .\client; npm run dev
```

Đảm bảo MySQL đang chạy và cấu hình `server/.env` trước khi khởi động backend. Mở ứng dụng tại `http://localhost:5173`.

---

## 8. Danh Mục API Backend (Endpoints)

Dưới đây là tóm tắt các endpoint API chính được hỗ trợ trong hệ thống:

| Nhóm chức năng | Phương thức | Đường dẫn API | Mô tả nghiệp vụ | Yêu cầu xác thực |
|---|:---:|---|---|:---:|
| **Xác thực (Auth)** | `POST` | `/api/auth/register` | Đăng ký tài khoản người dùng mới | Công khai |
| | `POST` | `/api/auth/login` | Đăng nhập hệ thống, cấp access/refresh token | Công khai |
| | `POST` | `/api/auth/refresh-token` | Làm mới Access Token khi hết hạn | Refresh Token |
| | `POST` | `/api/auth/forgot-password` | Yêu cầu gửi liên kết đặt lại mật khẩu | Công khai |
| | `POST` | `/api/auth/reset-password` | Xác lập mật khẩu mới bằng token hợp lệ | Công khai |
| | `GET` | `/api/auth/me` | Lấy thông tin hồ sơ người dùng đang đăng nhập | Bearer JWT |
| | `PUT` | `/api/auth/profile` | Cập nhật thông tin hồ sơ cá nhân | Bearer JWT |
| | `POST` | `/api/auth/avatar` | Tải lên ảnh đại diện đại diện mới (tối đa 5MB) | Bearer JWT |
| **Nhiệm vụ (Tasks)** | `GET` | `/api/tasks` | Lấy danh sách nhiệm vụ (hỗ trợ lọc, tìm kiếm, phân trang) | Bearer JWT |
| | `POST` | `/api/tasks` | Tạo mới nhiệm vụ cá nhân | Bearer JWT |
| | `GET` | `/api/tasks/:id` | Xem chi tiết thông tin một nhiệm vụ | Bearer JWT |
| | `PUT` | `/api/tasks/:id` | Cập nhật thông tin nhiệm vụ | Bearer JWT |
| | `PATCH` | `/api/tasks/:id/toggle` | Đánh dấu hoàn thành / chưa hoàn thành nhiệm vụ | Bearer JWT |
| | `DELETE` | `/api/tasks/:id` | Xóa nhiệm vụ | Bearer JWT |
| | `GET` | `/api/tasks/streak` | Tính toán chuỗi ngày hoàn thành liên tục (`tz_offset`) | Bearer JWT |
| **Thông báo (Notifications)** | `GET` | `/api/notifications?tz_offset=-420` | Lấy lịch sử nhắc hạn và số thông báo chưa đọc | Bearer JWT |
| | `PATCH` | `/api/notifications/read-all` | Đánh dấu toàn bộ thông báo đã đọc | Bearer JWT |
| **Danh mục (Categories)** | `GET` | `/api/categories` | Lấy toàn bộ danh mục của người dùng | Bearer JWT |
| | `POST` | `/api/categories` | Tạo danh mục mới kèm mã màu đại diện | Bearer JWT |
| **Dự án (Projects)** | `GET` | `/api/projects` | Lấy danh sách dự án người dùng tham gia | Bearer JWT |
| | `POST` | `/api/projects` | Tạo dự án nhóm mới | Bearer JWT |
| | `GET` | `/api/projects/:id` | Lấy thông tin chi tiết dự án, thành viên, sprints | Bearer JWT |
| | `POST` | `/api/projects/:id/members` | Mời thêm thành viên vào dự án theo email | Owner / Manager |
| | `POST` | `/api/projects/:id/sprints` | Tạo kỳ Sprint mới cho dự án | Owner / Manager |
| **Quản trị (Admin)** | `GET` | `/api/admin/stats` | Thống kê tổng quan tài nguyên hệ thống | Admin Role |
| | `GET` | `/api/admin/users` | Lấy danh sách người dùng (hỗ trợ `role=all\|admin\|user`) | Admin Role |
| | `GET` | `/api/admin/system` | Thông tin tài nguyên phần cứng, uptime, database | Admin Role |
| | `POST` | `/api/admin/tasks/cleanup` | Dọn dẹp các nhiệm vụ đã xóa / dữ liệu rác | Admin Role |
| | `POST` | `/api/admin/reminders/trigger` | Kích hoạt gửi email nhắc việc thủ công | Admin Role |

---

## 9. Quy Tắc Làm Việc Nhóm Trên Git (Git Flow)

Để đảm bảo an toàn mã nguồn và tính nhất quán cho đồ án học thuật:

1. **Bảo vệ nhánh `main`:** Nhánh `main` là nhánh phát hành chính thức, **tuyệt đối không commit trực tiếp**.
2. **Quy tắc phân chia nhánh làm việc:**
   - **Thiện (Backend):** `feature/api-tasks`, `feature/auth`, `feature/projects`
   - **Hòa (Frontend):** `feature/ui-tasks`, `feature/ui-login`, `feature/ui-kanban`
   - **Nhật (QA / Tester):** `test/api-cases`, `docs/report`
3. **Quy chuẩn thông điệp Commit (Conventional Commits):**
   - `feat(...)`: Phát triển tính năng mới.
   - `fix(...)`: Sửa lỗi phát hiện được từ kiểm thử.
   - `test(...)`: Bổ sung, điều chỉnh kịch bản kiểm thử (Test cases / Postman).
   - `docs(...)`: Cập nhật tài liệu kỹ thuật, báo cáo Word/Excel/Markdown.
   - `perf(...)`: Cải tiến hiệu năng truy vấn, chỉ mục CSDL.
   - `chore(...)`: Cập nhật thư viện, cấu hình môi trường, dọn dẹp dự án.

---

## 10. Liên Hệ & Đóng Góp

Mọi ý kiến đóng góp hoặc thắc mắc liên quan đến dự án và tài liệu kiểm thử, vui lòng liên hệ đại diện nhóm:
- **Trưởng nhóm (Backend):** Nguyễn Phạm Quang Thiện ([GitHub](https://github.com/Thien1707))
- **Giao diện (Frontend):** Nguyễn Thái Khánh Hòa
- **Kiểm thử & Báo cáo (QA/Docs):** Nguyễn Hoàng Minh Nhật (MSSV: `2374802010363`)

---
*© 2026 Nhóm Đồ Án CNPM07 – Khoa CNTT, Trường Đại học Văn Lang. Lưu hành nội bộ phục vụ học tập và nghiên cứu.*
