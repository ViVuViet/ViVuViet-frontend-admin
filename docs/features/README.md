# Danh Mục Đặc Tả Frontend Admin Theo 3 Sprint (`ViVuViet-frontend-admin`)

Bộ tài liệu đặc tả kỹ thuật cho **Cổng Quản Trị Nhà Xe (`ViVuViet-frontend-admin`)**, đối chiếu trực tiếp với hệ thống tài liệu Backend (`ViVuViet-backend/docs/features/`) và mã nguồn Next.js 16 tại `src/`.

## Tài liệu nền tảng dùng chung
- **Kiến trúc hệ thống & Design Patterns Admin FE:** [docs/ARCHITECTURE.md](../ARCHITECTURE.md)
- **Ma trận truy xuất yêu cầu 2 chiều (`FN → UC → US → AC / BR → TC`):** [docs/REQUIREMENTS_TRACEABILITY.md](../REQUIREMENTS_TRACEABILITY.md)
- **Kế hoạch kiểm thử & Báo cáo sửa lỗi:** [Test Plan](../testing/test-plan.md) | [Bug Report (BUG-ADM-01..14)](../../BUGS.md)

---

## Sprint 1: Nền tảng Admin, Multi-Tenant & Quản lý Tuyến / Chuyến

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 01** (`1.3`) | [feature-01-admin-auth-company-context.md](sprint-1/feature-01-admin-auth-company-context.md) | `/(auth)` + `SessionGate` | Đăng nhập 1 API, kiểm tra `COMPANY_ADMIN:<companyId>`, `CompanyBootstrap`, refresh chủ động `30s` (`BUG-ADM-04`) |
| **Feature 02** (`1.4`) | [feature-02-routes-trips-management.md](sprint-1/feature-02-routes-trips-management.md) | `/(admin)/tuyen-duong`, `/(admin)/chuyen` | CRUD Tuyến đường & Chuyến xe, mở bán, hủy chuyến kèm lý do, lịch chạy theo ngày/tuần |

---

## Sprint 2: Quản lý Xe, Tài xế, Phân công, Đơn đặt & Khách hàng

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 03** (`2.2`) | [feature-03-vehicles-drivers-dispatch.md](sprint-2/feature-03-vehicles-drivers-dispatch.md) | `/(admin)/xe`, `/(admin)/tai-xe`, `/(admin)/chuyen` | CRUD Xe, Sơ đồ ghế & 4 Giấy tờ xe, CRUD Tài xế + mật khẩu tạm, phân công chống trùng lịch |
| **Feature 04** (`2.1`) | [feature-04-bookings-customers-management.md](sprint-2/feature-04-bookings-customers-management.md) | `/(admin)/don-dat`, `/(admin)/khach-hang` | 7 tab trạng thái đơn đặt + thống kê hôm nay (1 API), Admin hủy vé bắt buộc lý do, danh sách & lịch sử khách theo hãng |

---

## Sprint 3: Dashboard, Đối soát Doanh thu, Sự cố Admin & Khóa lỗi Hồi quy

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 05** (`3.1`, `3.2`, `3.3`) | [feature-05-dashboard-revenue-accounts-incidents.md](sprint-3/feature-05-dashboard-revenue-accounts-incidents.md) | `/(admin)/tong-quan`, `/(admin)/doanh-thu`, `/(admin)/chuyen` | Dashboard 1 API (`BUG-ADM-05`, `BUG-ADM-12`), Đối soát thực thu theo tuyến/chuyến, Xử lý sự cố Admin + `useCompanyAdmins`, **101 file / 590 Vitest cases** pass 100% (v4 R2, 21/12/2026) |
