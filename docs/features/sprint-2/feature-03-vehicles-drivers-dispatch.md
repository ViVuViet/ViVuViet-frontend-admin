# Feature 03 (FE Admin): Quản lý Xe, Sơ đồ Ghế, Tài xế & Phân công Chuyến

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.2` (`UC-09`, `UC-10`, `UC-11`)
- **Phụ thuộc:** Backend Feature 7 (`CompanyVehicleController`, `CompanyDriverController`, `CompanyTripController`)
- **Màn hình / Route:** `/(admin)/xe`, `/(admin)/tai-xe`, `/(admin)/chuyen` (modal phân công)

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Quản lý Xe (`src/app/(admin)/xe/`):**
  - `page.tsx`, `_components/{xe-board,xe-stats,xe-filters,xe-table,xe-form-modal,xe-form-body,xe-delete-modal,xe-seat-modal,xe-seat-body,xe-document-modal,xe-document-body,xe-empty-state,xe-error-state}.tsx`
  - `_hooks/{use-xe-board,use-xe-form,use-xe-seat-form,use-xe-seat-body,use-xe-document-form}.ts`
  - `_utils/{map-vehicle,seat-layout,xe-form}.ts`
- **Quản lý Tài xế (`src/app/(admin)/tai-xe/`):**
  - `page.tsx`, `_components/*`, `_hooks/use-tai-xe-board.ts`, `_utils/{tai-xe-form,tai-xe-list}.ts`
- **Phân công trên Chuyến (`src/app/(admin)/chuyen/`):**
  - `src/api/chuyen/api/{assign-trip,get-trip-assignment}.ts`, `tanstack/use-{assign-trip,trip-assignments}.ts`
- **Zustand Stores & API (`src/global-states/`, `src/api/`):**
  - `xe-filters-store.ts`, `tai-xe-filters-store.ts`
  - `src/api/xe/{api,tanstack}/*`, `src/api/tai-xe/{api,tanstack}/*`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `GET/POST/PATCH/DELETE /bus-companies/{id}/vehicles` | CRUD phương tiện | `plateNumber`, `vehicleType`, `seatCapacity`, `status` | Danh sách xe, kiểm tra `hasSeatLayout` khóa sửa sức chứa |
| `GET/PUT /bus-companies/{id}/vehicles/{vehicleId}/seats` | Xem & cấu hình sơ đồ ghế | `layoutName`, `seats[]` (`seatCode`, `rowNo`, `columnNo`, `deckNo`, `seatType`) | Lưới chỉnh sửa trực quan 2 tầng/lối đi |
| `GET/PUT /bus-companies/{id}/vehicles/{vehicleId}/documents` | Xem & cập nhật 4 loại giấy tờ xe | `docType`, `documentNumber`, `issuedOn`, `expiresOn`, `issuer` | Tự tính trạng thái hạn (`VALID`/`EXPIRING`/`EXPIRED`) |
| `GET/POST/PATCH /bus-companies/{id}/drivers` | Danh sách, tạo & sửa tài xế | `fullName`, `phone`, `email`, `licenseNumber`, `licenseClass`, `licenseExpiresOn`, `employeeCode` | Tạo mới trả `temporaryPassword` 1 lần; sửa chỉ gửi field thay đổi |
| `PATCH /bus-companies/{id}/drivers/{driverId}/status` | Khóa / Mở khóa tài xế | `status` | Cập nhật trạng thái làm việc |
| `POST /bus-companies/{id}/drivers/{driverId}/reset-password` | Cấp lại mật khẩu tạm | — | Hiển thị mật khẩu tạm 1 lần và thu hồi phiên cũ phía BE |
| `PUT /bus-companies/{id}/trips/{tripId}/assignment` | Phân công xe & tài xế chính | `{ wsRequest: { vehicleId, driverId } }` | Trả `TripAssignmentResponse`; đổi tài xế reset badge lệnh về `chưa nhận` |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-21` (Xe, Ghế, Giấy tờ & Guard):**
   - `validateXeForm`: bắt buộc `soCho` là số nguyên (`Number.isInteger` — `BUG-ADM-01`), chuẩn hóa biển số không phân biệt hoa/thường/khoảng trắng.
   - `capacityLocked`: sử dụng `vehicle.hasSeatLayout` từ Backend để khóa trường sức chứa khi xe đã có sơ đồ ghế (`BUG-ADM-13`).
   - `validateSeatEditor`: tên sơ đồ không rỗng và ≤ 120 ký tự; lưới mặc định 5×3 khi xe chưa có ghế.
   - `saving` và `deleting` khóa nút lưu/xóa xe khỏi double-submit (`BUG-ADM-08`, `BUG-ADM-09`).
2. **`BR-22` (Tài xế & Phân trang):**
   - Chế độ chỉnh sửa chỉ gửi `PATCH` các field thực sự thay đổi; cảnh báo GPLX sắp hết hạn ở mốc 45 ngày (`soNgayConLai`, `laSapHetHan`).
   - `computePageCount` chặn `size <= 0` (`BUG-ADM-03`).
3. **`BR-23` (Phân công & Trạng thái lệnh — `BUG-ADM-14`):**
   - Hàm `lenhSauPhanCong(driverChanged, coXeVaTaiXe, lenhHienTai)` đồng bộ badge lệnh chính xác: nếu đổi tài xế khác → chuyển về `"chưa nhận"` (`ASSIGNED`), nếu chỉ đổi xe và giữ nguyên tài xế → giữ trạng thái nhận lệnh hiện tại.

---

## 4. User Flow

### `UC-09`, `UC-10`, `UC-11`: Quản lý Xe, Tài xế & Phân công
- **Happy Path:**
  1. Admin vào `/(admin)/xe` tạo xe mới, mở `XeSeatModal` cấu hình sơ đồ ghế (chọn lối đi/tầng/mã ghế), mở `XeDocumentModal` cập nhật đăng kiểm/bảo hiểm.
  2. Admin vào `/(admin)/tai-xe` thêm tài xế và sao chép `temporaryPassword` cấp cho tài xế.
  3. Tại `/(admin)/chuyen`, Admin mở modal phân công, chọn xe + tài xế trống lịch và lưu phân công (`PUT .../assignment`).
- **Edge Cases:**
  - Nhập `soCho = "1.5"` → chặn ở `validateXeForm`.
  - Xe hoặc tài xế trùng lịch chuyến khác → Backend trả `409 Conflict`, modal phân công giữ nguyên dữ liệu để Admin chọn xe/tài xế khác.

---

## 5. Acceptance Criteria

- [x] Khóa sửa sức chứa chính xác theo `hasSeatLayout`; chặn double-submit khi tạo/sửa/xóa xe.
- [x] Cấu hình sơ đồ ghế và 4 loại giấy tờ xe đồng bộ đầy đủ với Backend.
- [x] Tạo mới và reset mật khẩu tài xế hiển thị `temporaryPassword` rõ ràng; phân công đổi tài xế reset badge lệnh về chưa nhận.
- [x] Đã phủ Vitest: `xe-form.test.ts`, `seat-layout.test.ts`, `map-vehicle.test.ts`, `xe-form-body.test.tsx`, `xe-delete-modal.test.tsx`, `tai-xe-form.test.ts`, `tai-xe-list.test.ts`, `tai-xe.test.ts`, `map-trip.test.ts`.
