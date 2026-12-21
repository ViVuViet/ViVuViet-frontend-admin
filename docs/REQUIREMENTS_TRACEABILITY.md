# Đặc Tả Yêu Cầu, Quy Tắc Nghiệp Vụ & Ma Trận Truy Xuất 2 Chiều (ViVuViet Frontend Admin)

Tài liệu này ánh xạ toàn bộ yêu cầu của **Cổng Quản Trị Nhà Xe (`ViVuViet-frontend-admin`)** theo cấu trúc **`FN → UC → US → AC / BR → FE Route / Store / API → TC`**, đồng bộ với Backend.

- Kiến trúc Frontend Admin: [ARCHITECTURE.md](ARCHITECTURE.md)
- Danh mục đặc tả tính năng theo Sprint: [features/README.md](features/README.md)
- Kế hoạch kiểm thử & Báo cáo lỗi: [testing/test-plan.md](testing/test-plan.md), [../BUGS.md](../BUGS.md)

---

## 1. Quy ước mã định danh

| Cấp độ | Định dạng | Ý nghĩa |
|---|---|---|
| **Chức năng (`FN`)** | `FN-01`, `FN-04` | Xác thực/Phân quyền Admin & Quản trị Điều hành Nhà xe |
| **Use Case (`UC`)** | `UC-02`, `UC-04`, `UC-05`, `UC-08`..`UC-18` | Ca sử dụng khớp 1-1 với Backend Use Case Diagram |
| **User Story (`US`)** | `US-XX.Y` | Câu chuyện người dùng theo từng UC |
| **Acceptance Criteria (`AC`)** | `AC-XX.Y.Z` | Tiêu chí chấp nhận `[Happy Path]` / `[Edge Case]` |
| **Business Rule (`BR`)** | `BR-01`..`BR-04`, `BR-19`..`BR-27` | Quy tắc nghiệp vụ phía Admin FE đồng bộ Backend |
| **Test Case (`TC`)** | `src/**/__tests__/*.test.ts(x)` | **101 file / 590 Vitest cases** pass 100% (v4 R2, 21/12/2026) |

---

## 2. Quy tắc nghiệp vụ Frontend Admin (`BR-01`..`BR-04`, `BR-19`..`BR-27`)

| Mã BR | Tên quy tắc | Thực thi tại `ViVuViet-frontend-admin` | Vị trí mã nguồn |
|---|---|---|---|
| **BR-01..04** | Xác thực, Refresh chủ động & Multi-Tenant `COMPANY_ADMIN` | `getAdminAccessDenial` bắt buộc `ACTIVE` và authority `COMPANY_ADMIN:<companyId>`; `useSessionRefresh` giãn cách tối thiểu `30s` (`BUG-ADM-04`); `endSession()` xóa store + cache khi refresh thất bại. | `src/api/auth/api/get-me.ts`, `src/hooks/use-session-refresh.ts`, `src/api/interceptor.ts` |
| **BR-19** | Ràng buộc Tuyến đường | Kiểm tra số hữu hạn cho `km`, `durationMinutes`, `baseFareAmount` (`BUG-ADM-02`); chặn double-click toggle trạng thái tuyến (`updateRoute.isPending`). | `src/app/(admin)/tuyen-duong/_utils/tuyen-duong-form.ts`, `_hooks/use-tuyen-duong-board.ts` |
| **BR-20** | Vòng đời Chuyến xe & Hiển thị | Chỉ cho sửa/xóa chuyến `DRAFT`; xuất bản và hủy chuyến (bắt buộc nhập lý do) qua modal có guard double-submit; giữ trạng thái badge lệnh phân công chính xác qua `lenhSauPhanCong` (`BUG-ADM-14`). | `src/app/(admin)/chuyen/_hooks/use-chuyen-board.ts`, `_utils/map-trip.ts` |
| **BR-21** | Xe, Sơ đồ ghế & 4 Giấy tờ | Kiểm tra `soCho` là số nguyên hợp lệ (`BUG-ADM-01`), khóa sửa sức chứa theo `hasSeatLayout` (`BUG-ADM-13`), chặn double-submit khi lưu/xóa xe (`BUG-ADM-08`, `BUG-ADM-09`), cảnh báo hạn giấy tờ mốc 45 ngày. | `src/app/(admin)/xe/_utils/{xe-form,seat-layout,map-vehicle}.ts`, `_hooks/use-xe-board.ts` |
| **BR-22** | Quản lý Tài xế & Mật khẩu tạm | Form tạo mới/cập nhật partial theo field thay đổi; hiển thị mật khẩu tạm 1 lần khi tạo/reset mật khẩu; `computePageCount` chặn `size <= 0` (`BUG-ADM-03`). | `src/app/(admin)/tai-xe/_utils/{tai-xe-form,tai-xe-list}.ts`, `_hooks/use-tai-xe-board.ts` |
| **BR-23** | Phân công Xe/Tài xế chống trùng lịch | Kiểm tra xung đột lịch xe/tài xế, hiển thị lưới lịch (`buildLichWindow`) và đồng bộ badge phân công sau khi lưu (`BUG-ADM-14`). | `src/app/(admin)/chuyen/_hooks/use-chuyen-lich.ts`, `_utils/chuyen-lich.ts` |
| **BR-24** | Lọc Đơn đặt 7 tab & Cô lập Khách hàng | `getCompanyBookingsOverviewAPI` lấy 1 API cho `{ page, statusCounts, statistics }`; tự đảo khoảng ngày khởi hành nếu `from > to`; dùng múi giờ `Asia/Ho_Chi_Minh` (`BUG-ADM-11`); ẩn trường `accountStatus` không có ở BE (`BUG-ADM-06`, `BUG-ADM-07`). | `src/api/don-dat/api/list-bookings.ts`, `src/utils/vn-date.ts`, `src/app/(admin)/khach-hang/` |
| **BR-25** | Luồng xử lý Sự cố Admin | Nạp danh sách Admin thật từ `GET /bus-companies/{id}/admins` cho dropdown phân công; chuyển `OPEN → IN_PROGRESS` và `IN_PROGRESS → RESOLVED` với `sucoSaving` chặn double-submit (`BUG-ADM-10`). | `src/api/admin/api/list-admins.ts`, `src/app/(admin)/chuyen/_components/chuyen-suco-*-modal.tsx` |
| **BR-26** | Dashboard 1 API & Đối soát Doanh thu | `GET .../dashboard/overview` cho 6 khối tổng quan (invalidate đúng prefix `["dashboard-overview", companyId]` — `BUG-ADM-05`), không nhân 100 `occupancyRate` (`BUG-ADM-12`); `GET .../reports/revenue/overview` đối soát `expectedRevenue` vs `collectedRevenue` và `driverWage`; thẻ "Doanh thu thực thu"/"Vé đã thu" dùng `analytics.collectedRevenue`/`collectedTickets` (không phải giá trị vé dự kiến) và hiển thị "chờ hoàn" cho vé hủy đã thu khi `cancelledCollectedRevenue > 0` (`BUG-04`, v4 R2). | `src/api/tong-quan/api/get-overview.ts`, `src/api/doanh-thu/api/get-revenue-overview.ts`, `src/app/(admin)/tong-quan/_utils/map-dashboard.ts`, `src/app/(admin)/doanh-thu/_components/summary-cards.tsx`, `_utils/map-report.ts` |
| **BR-27** | Quản lý & Phân công Nhân sự Admin | Truy xuất danh sách tài khoản `COMPANY_ADMIN` đang hoạt động của hãng qua `useCompanyAdmins` phục vụ điều phối & xử lý sự cố theo đúng tenant. | `src/api/admin/tanstack/use-company-admins.ts` |

---

## 3. Ma trận truy xuất 2 chiều (`FN → UC → US → Route/API/Store → Vitest`)

| FN | UC | US | Mô tả ngắn | Màn hình / API / Store | Bộ kiểm thử Vitest (`src/**/__tests__/`) |
|---|---|---|---|---|---|
| **FN-01** | `UC-02` | `US-02.1`, `US-02.2` | Đăng nhập Admin, RBAC `COMPANY_ADMIN`, Refresh & Logout | `/(auth)`, `SessionGate`, `CompanyBootstrap`, `session-store`, `company-store` | `use-admin-access.test.tsx`, `use-session-refresh-loop.test.tsx`, `session-store.test.ts`, `company-store.test.ts` |
| **FN-04** | `UC-08` | `US-08.1` | Quản lý danh mục Tuyến đường của hãng | `/(admin)/tuyen-duong`, `tuyen-duong-filters-store`, `src/api/tuyen-duong/` | `tuyen-duong-form.test.ts`, `tuyen-duong-table.test.tsx`, `map-route.test.ts` |
| **FN-04** | `UC-09` | `US-09.1`, `US-09.2` | Quản lý Xe, Sơ đồ ghế & 4 Giấy tờ xe | `/(admin)/xe`, `xe-filters-store`, `src/api/xe/` | `xe-form.test.ts`, `seat-layout.test.ts`, `map-vehicle.test.ts`, `xe-form-body.test.tsx`, `xe-delete-modal.test.tsx` |
| **FN-04** | `UC-10` | `US-10.1` | Quản lý Tài xế, Mật khẩu tạm & Khóa tài khoản | `/(admin)/tai-xe`, `tai-xe-filters-store`, `src/api/tai-xe/` | `tai-xe-form.test.ts`, `tai-xe-list.test.ts`, `tai-xe.test.ts` |
| **FN-04** | `UC-11`, `UC-12` | `US-11.1`, `US-12.1` | Quản lý Chuyến xe, Mở bán, Hủy & Phân công | `/(admin)/chuyen`, `chuyen-filters-store`, `src/api/chuyen/` | `map-trip.test.ts`, `chuyen-form.test.ts`, `chuyen-lich.test.ts` |
| **FN-04** | `UC-15` | `US-15.1`, `US-15.2` | Quản lý Đơn đặt 7 tab, Hủy đơn & Khách hàng hãng | `/(admin)/don-dat`, `/(admin)/khach-hang`, `src/api/{don-dat,khach-hang}/` | `list-bookings.test.ts`, `map-booking.test.ts`, `customers.test.ts`, `map-customer.test.ts`, `filters-stores.test.ts` |
| **FN-04** | `UC-16` | `US-16.2` | Tiếp nhận & Đóng sự cố chuyến xe cho Admin | `/(admin)/chuyen`, `useCompanyAdmins`, `startIncident`, `resolveIncident` | `chuyen-suco-xu-ly-modal.test.tsx`, `chuyen-suco-ket-qua-modal.test.tsx` |
| **FN-04** | `UC-17`, `UC-18` | `US-17.1`, `US-17.2` | Dashboard Tổng quan, Báo cáo Doanh thu & Đối soát | `/(admin)/tong-quan`, `/(admin)/doanh-thu`, `src/api/{tong-quan,doanh-thu}/` | `use-tong-quan-dashboard.test.tsx`, `map-dashboard.test.ts`, `map-report.test.ts`, `map-recon-detail.test.ts`, `summary-cards.collected.test.tsx`, `get-revenue-overview.test.ts` (v4 R2) |
