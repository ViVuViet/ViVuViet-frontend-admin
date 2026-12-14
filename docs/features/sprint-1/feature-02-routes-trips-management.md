# Feature 02 (FE Admin): Quản lý Tuyến đường & Chuyến xe

- **Sprint:** Sprint 1 (Nền tảng & Quản lý danh mục)
- **Mã công việc:** `1.4` (`UC-04`, `UC-08`, `UC-11`, `UC-12`)
- **Phụ thuộc:** Backend Feature 4 (`AreaController`, `CompanyRouteController`, `CompanyTripController`)
- **Màn hình / Route:** `/(admin)/tuyen-duong`, `/(admin)/chuyen`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Tuyến đường (`src/app/(admin)/tuyen-duong/`):**
  - `page.tsx`, `_components/{tuyen-duong-board,tuyen-duong-toolbar,tuyen-duong-table,tuyen-duong-form-modal,tuyen-duong-form-body}.tsx`
  - `_hooks/{use-tuyen-duong-board,use-tuyen-duong-form}.ts`, `_utils/{map-route,tuyen-duong-form}.ts`
- **Chuyến xe (`src/app/(admin)/chuyen/`):**
  - `page.tsx`, `_components/{chuyen-board,page-head,chuyen-toolbar,chuyen-table,chuyen-lich,chuyen-form-modal,chuyen-form-body,chuyen-detail-drawer,chuyen-cancel-modal,chuyen-delete-modal,avail-row}.tsx`
  - `_hooks/{use-chuyen-board,use-chuyen-form,use-chuyen-lich,use-chuyen-detail,use-chuyen-detail-drawer,use-chuyen-tab-trips,use-chuyen-cancel-form}.ts`
  - `_utils/{map-trip,chuyen-form,chuyen-lich,chuyen-detail}.ts`
- **Zustand Stores & API (`src/global-states/`, `src/api/`):**
  - `tuyen-duong-filters-store.ts`, `chuyen-filters-store.ts`
  - `src/api/area/`, `src/api/tuyen-duong/`, `src/api/chuyen/`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `GET /areas` | Nạp danh mục điểm đi/điểm đến | — | Combobox chọn `originAreaId`, `destinationAreaId` khi tạo tuyến |
| `GET/POST/PATCH /bus-companies/{companyId}/routes` | Danh sách, tạo & cập nhật tuyến | `code`, `name`, `originAreaId`, `destinationAreaId`, `distanceKm`, `durationMinutes`, `baseFareAmount`, `status` | Cập nhật bảng tuyến, toggle `ACTIVE`/`INACTIVE` |
| `GET/POST/PATCH/DELETE /bus-companies/{companyId}/trips` | Danh sách (lọc/tab), tạo, sửa, xóa `DRAFT` | `routeId`, `tripCode`, `departureAt`, `expectedArrivalAt`, `bookingCutoffAt`, `fareAmount`, `driverWage` | Trả `TripResponse` kèm `assignment`, `seatSummary`, `activeIncident` |
| `GET /bus-companies/{companyId}/trips/{tripId}` | Chi tiết chuyến & danh sách đơn/sự cố | `tripId` | Nạp `ChuyenDetailDrawer` |
| `POST /bus-companies/{companyId}/trips/{tripId}/publish` | Mở bán chuyến (`DRAFT → SCHEDULED`) | `tripId` | Yêu cầu đã có xe + tài xế + giá hợp lệ |
| `POST /bus-companies/{companyId}/trips/{tripId}/cancel` | Hủy chuyến (`reason` bắt buộc) | `{ wsRequest: { reason } }` | Mở `ChuyenCancelModal`, hủy kèm hủy đơn con phía BE |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-19` (Validation Tuyến đường & Chặn Double-Click):**
   - `validateTuyenDuongForm` kiểm tra `originAreaId !== destinationAreaId`, `km`/`min`/`price` phải là số hữu hạn (`Number.isFinite`, > 0 — `BUG-ADM-02`).
   - Công tắc kích hoạt/tạm ngưng tuyến truyền trạng thái `toggling` từ `updateRoute.isPending` để vô hiệu hóa click liên tiếp (`tuyen-duong-table.tsx`).
2. **`BR-20` (Vòng đời Chuyến & Hiển thị nhất quán):**
   - `mapTrip` suy nhãn tuyến từ khu vực khi `route.name` chưa đồng bộ; tab `Đã hủy` tải `CANCELLED` đúng theo enum Backend (`DRAFT`, `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`).
   - Nút sửa/xóa chỉ khả dụng với chuyến `DRAFT`; hủy chuyến bắt buộc nhập lý do (`ChuyenCancelModal`).
   - `buildLichWindow` tính khung giờ hiển thị lịch trực quan theo các chuyến có giờ khởi hành sớm (`04:30` → nới `from=240`).

---

## 4. User Flow

### `UC-08` & `UC-11`: Quản lý Tuyến & Chuyến xe
- **Happy Path:**
  1. Admin vào `/(admin)/tuyen-duong`, tạo tuyến mới (chọn khu vực đi/đến, mã tuyến, cự ly, thời lượng, giá cơ bản) và bật `ACTIVE`.
  2. Admin sang `/(admin)/chuyen`, tạo chuyến nháp (`DRAFT`), cấu hình giá vé/thời gian khởi hành/cutoff, xem lịch biểu trên `ChuyenLich`, sau đó bấm **Mở bán** (`publish`).
- **Edge Cases:**
  - Nhập ký tự không phải số (`"abc"`) vào cự ly/thời gian/giá tuyến → bị chặn ngay ở `validateTuyenDuongForm`.
  - Bấm mở bán khi chuyến chưa gán xe hoặc tài xế → Backend trả lỗi nghiệp vụ, hiển thị `Toast` chi tiết cho Admin.

---

## 5. Acceptance Criteria

- [x] CRUD tuyến đường và toggle trạng thái chặn được double-click (`updateRoute.isPending`).
- [x] CRUD chuyến, lọc theo tab trạng thái (`Tất cả`, `Nháp`, `Sắp chạy`, `Đang chạy`, `Hoàn thành`, `Đã hủy`) và chế độ xem lịch tuần hoạt động chính xác.
- [x] Mở bán và hủy chuyến (bắt buộc nhập lý do) đồng bộ lại query chuyến ngay lập tức.
- [x] Đã phủ Vitest: `tuyen-duong-form.test.ts`, `tuyen-duong-table.test.tsx`, `map-route.test.ts`, `map-trip.test.ts`, `chuyen-form.test.ts`, `chuyen-lich.test.ts`, `route-label.test.ts`.
