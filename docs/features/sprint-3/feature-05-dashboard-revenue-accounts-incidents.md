# Feature 05 (FE Admin): Dashboard Tổng quan, Đối soát Doanh thu, Sự cố Admin & Release

- **Sprint:** Sprint 3 (Tính năng nâng cao & Quản trị)
- **Mã công việc:** `3.1`, `3.2`, `3.3` (`UC-16`, `UC-17`, `UC-18`)
- **Phụ thuộc:** Backend Feature 9 (`DashboardController`, `RevenueController`, `CompanyAdminController`) & Feature 10 (`CompanyIncidentController`)
- **Màn hình / Route:** `/(admin)/tong-quan`, `/(admin)/doanh-thu`, `/(admin)/chuyen` (modal sự cố)

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Dashboard Tổng quan (`src/app/(admin)/tong-quan/`):**
  - `page.tsx`, `_components/{tong-quan-dashboard,dash-head,kpi-stats,stat-card,revenue-chart,today-trips-panel,top-drivers-panel,top-routes-panel,open-incidents-panel,dash-skeleton,dash-states}.tsx`
  - `_hooks/{use-tong-quan-dashboard,use-revenue-chart}.ts`, `_utils/map-dashboard.ts`
- **Báo cáo & Đối soát Doanh thu (`src/app/(admin)/doanh-thu/`):**
  - `page.tsx`, `_components/{page-head,period-filter,summary-cards,revenue-chart,route-breakdown,recon-table,recon-detail-modal}.tsx`
  - `_hooks/{use-doanh-thu-report,use-doanh-thu-by-route,use-doanh-thu-reconciliation,use-recon-detail,use-revenue-chart}.ts`
  - `_utils/{map-report,map-recon-detail}.ts`, `src/global-states/doanh-thu-store.ts`
- **Xử lý Sự cố Admin & Nhân sự (`src/app/(admin)/chuyen/` & `src/api/admin/`):**
  - `_components/{chuyen-suco-xu-ly-modal,chuyen-suco-ket-qua-modal}.tsx`
  - `_hooks/{use-chuyen-suco-xu-ly-form,use-chuyen-suco-ket-qua-form,use-chuyen-board}.ts`
  - `src/api/chuyen/api/{start-incident,resolve-incident}.ts`, `src/api/admin/{api/list-admins.ts,tanstack/use-company-admins.ts}`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Query | Response / State xử lý |
|---|---|---|---|
| `GET /bus-companies/{id}/dashboard/overview` | Nạp toàn bộ Dashboard (**1 API**) | `from`, `to`, `topLimit=5` | `{ summary, tripPoints, todayTrips, topDrivers, topRoutes, openIncidents }` |
| `GET /bus-companies/{id}/reports/revenue/overview` | Báo cáo & Đối soát Doanh thu (**1 API**) | `from`, `to`, `status?`, `routeId?` | `{ report (kèm analytics/daily), byRoute, reconciliation (totals + trips) }` |
| `GET /bus-companies/{id}/admins` | Lấy danh sách nhân sự Admin của hãng | `q?`, `status?`, `page`, `size` | Nạp dropdown người phụ trách thật khi xử lý sự cố (thay cho danh sách cứng cũ) |
| `PATCH /bus-companies/{id}/trips/{tripId}/incidents/{incidentId}/start` | Nhận xử lý sự cố (`OPEN → IN_PROGRESS`) | `{ wsRequest: { assignedToUserId, plannedAction, handlingNote? } }` | Cập nhật trạng thái sự cố trên chuyến và Dashboard |
| `PATCH /bus-companies/{id}/trips/{tripId}/incidents/{incidentId}/resolve` | Ghi kết quả & đóng sự cố (`IN_PROGRESS → RESOLVED`) | `{ wsRequest: { actualAction, resolutionNote } }` | Đóng sự cố và invalidate danh sách chuyến + tổng quan |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-26` (Tổng quan & Đối soát Doanh thu chính xác):**
   - `reload()` trong `useTongQuanDashboard` invalidate đúng prefix key `["dashboard-overview", companyId]` (`BUG-ADM-05`).
   - `mapTopRoutes` giữ nguyên phần trăm `Math.round(route.occupancyRate)` từ Backend, không nhân 100 (`BUG-ADM-12`).
   - `mapSummaryToKpis` hiển thị `"—"` khi kỳ trước = `0` hoặc chia cho `0`.
   - Bảng đối soát tách bạch `expectedRevenue`, `collectedRevenue`, `driverWage` và `difference`, làm nổi bật các chuyến lệch thu (`mismatchedTrips`).
2. **`BR-25` & `BR-27` (Xử lý Sự cố & Chống Double-Submit):**
   - Dropdown người xử lý trong `ChuyenSucoXuLyModal` lấy dữ liệu động từ `useCompanyAdmins(companyId, { status: "ACTIVE" })`.
   - `useChuyenBoard` sử dụng cờ `sucoSaving` (`startIncidentMutation.isPending || resolveIncidentMutation.isPending`) truyền `submitting` vào cả 2 modal sự cố để chặn double-submit (`BUG-ADM-10`).
3. **Chất lượng Release Sprint 3 (`BUGS.md`):**
   - Toàn bộ 14 bug `BUG-ADM-01..14` đã được xử lý triệt để và khóa bằng regression test.
   - Bộ kiểm thử Vitest đạt **101 file / 590 test cases pass 100%** (V4, 21/12/2026), `tsc --noEmit` và `npm run lint` sạch.

---

## 4. User Flow

### `UC-17`: Theo dõi Tổng quan & Đối soát Doanh thu
- **Happy Path:**
  1. Admin mở `/(admin)/tong-quan` → 1 API trả về KPI chuyến/vé/thực thu, biểu đồ theo ngày, chuyến hôm nay, top tài xế, top tuyến và sự cố đang mở; bấm **Làm mới** tải lại toàn bộ 6 khối.
  2. Admin mở `/(admin)/doanh-thu`, chọn khoảng ngày/tuyến/trạng thái → xem đối chiếu dự kiến vs thực thu và chi tiết từng chuyến qua `ReconDetailModal`.
- **Edge Cases:**
  - Khoảng kỳ trước không có dữ liệu (`previous = 0`) → hiển thị `"—"` thay vì `Infinity%` hoặc `NaN%`.

### `UC-16`: Tiếp nhận & Đóng Sự cố Chuyến xe
- **Happy Path:**
  1. Trên `/(admin)/chuyen`, chuyến có `activeIncident` (`OPEN`) hiển thị badge cảnh báo; Admin mở chi tiết chuyến và bấm **Tiếp nhận xử lý** (`ChuyenSucoXuLyModal`), chọn người phụ trách từ danh sách Admin thật + biện pháp dự kiến.
  2. Sau khi xử lý xong, Admin mở `ChuyenSucoKetQuaModal`, nhập biện pháp thực tế và kết quả để đóng sự cố (`RESOLVED`).
- **Edge Cases:**
  - Sự cố đã `RESOLVED` → không cho sửa/đóng lại; nút lưu bị disable trong lúc đang gửi (`sucoSaving = true`).

---

## 5. Acceptance Criteria

- [x] Nút làm mới trên Tổng quan gọi lại đúng query `["dashboard-overview", companyId]`; tỉ lệ lấp ghế top tuyến hiển thị đúng `%` (`BUG-ADM-05`, `BUG-ADM-12`).
- [x] Màn Doanh thu hiển thị đầy đủ biểu đồ kỳ, phân tích theo tuyến và bảng đối soát `expectedRevenue` vs `collectedRevenue` + `driverWage` trong 1 API.
- [x] Luồng xử lý & đóng sự cố lấy danh sách Admin thật từ Backend và khóa double-submit trong cả 2 modal.
- [x] Đã phủ Vitest: **101 file / 590 cases** (V4, 21/12/2026; `use-tong-quan-dashboard.test.tsx`, `map-dashboard.test.ts`, `map-report.test.ts`, `map-recon-detail.test.ts`, `chuyen-suco-xu-ly-modal.test.tsx`, `chuyen-suco-ket-qua-modal.test.tsx`, `summary-cards.collected.test.tsx`, `get-revenue-overview.test.ts`).
