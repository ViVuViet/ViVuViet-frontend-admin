# Feature 04 (FE Admin): Quản lý Đơn đặt (7 Tab) & Khách hàng theo Hãng

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.1` (`UC-15`)
- **Phụ thuộc:** Backend Feature 6 (`CompanyBookingController`, `CompanyCustomerController`)
- **Màn hình / Route:** `/(admin)/don-dat`, `/(admin)/khach-hang`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Đơn đặt (`src/app/(admin)/don-dat/`):**
  - `page.tsx`, `_components/{don-dat-board,don-dat-stats,don-dat-toolbar,don-dat-table,don-dat-detail-drawer,don-dat-cancel-modal,don-dat-from-params}.tsx`
  - `_hooks/{use-don-dat-board,use-don-dat-cancel}.ts`, `_utils/map-booking.ts`
- **Khách hàng (`src/app/(admin)/khach-hang/`):**
  - `page.tsx`, `_components/{khach-hang-board,khach-hang-filters,khach-hang-table,khach-hang-detail-modal,khach-hang-empty-state,khach-hang-error-state}.tsx`
  - `_hooks/use-khach-hang-board.ts`, `_utils/{map-customer,tach-email}.ts`
- **Zustand Stores & API (`src/global-states/`, `src/api/`, `src/utils/`):**
  - `don-dat-filters-store.ts`, `khach-hang-filters-store.ts`
  - `src/api/don-dat/`, `src/api/khach-hang/`, `src/utils/vn-date.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Query | Response / State xử lý |
|---|---|---|---|
| `GET /bus-companies/{companyId}/bookings` | Gộp danh sách đơn + số đếm 7 tab + thống kê hôm nay (**1 API**) | `viewStatus`, `routeId`, `tripId`, `customerId`, `fromDate`, `toDate`, `departureFrom`, `departureTo`, `q`, `page`, `size` | `{ page, statusCounts (7 tab), statistics }` |
| `GET /bus-companies/{companyId}/bookings/{bookingId}` | Chi tiết đơn, vé con, thu tiền & lịch sử | `bookingId` | Nạp `DonDatDetailDrawer` |
| `POST /bus-companies/{companyId}/bookings/{bookingId}/cancel` | Admin hủy đơn đặt vé | `{ wsRequest: { reason } }` (bắt buộc) | Giải phóng ghế và invalidate `["bookings"]` |
| `GET /bus-companies/{companyId}/customers` | Danh sách khách hàng của hãng | `q`, `page`, `size` | Số đơn (`bookingCount`), lần đặt gần nhất (`lastBookingAt`), tổng chi tiêu |
| `GET /bus-companies/{companyId}/customers/{customerId}` | Chi tiết khách & lịch sử đặt vé tại hãng | `customerId` | Nạp `KhachHangDetailModal`, sắp xếp vé mới nhất lên đầu |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-24` (Lọc 7 tab & Thống kê đúng múi giờ VN):**
   - 7 tab `BookingViewStatus`: `HOLDING`, `EXPIRED`, `CANCELLED`, `BOOKED`, `PICKED_UP`, `COMPLETED`, `NO_SHOW` lấy số lượng trực tiếp từ `statusCounts`.
   - `don-dat-filters-store.setDepartureRange` tự động đảo nếu `from > to`; `DonDatToolbar` gắn `max={departureTo}` cho input từ ngày.
   - `list-bookings.ts` dùng `dateInTimeZone(new Date(), "Asia/Ho_Chi_Minh")` cho nhãn ngày thống kê hôm nay, tránh lệch 1 ngày lúc `00:30` giờ VN (`BUG-ADM-11`).
2. **Hủy đơn bắt buộc lý do:** Admin hủy đơn qua `DonDatCancelModal` bắt buộc nhập `reason` (không rỗng, ≤ 500 ký tự).
3. **Hiển thị trung thực dữ liệu Khách hàng (`BUG-ADM-06`, `BUG-ADM-07`):**
   - Không gán nhầm `lastBookingAt` làm ngày tạo tài khoản; hiển thị `"—"` khi backend không trả trường `createdAt`.
   - Đã loại bỏ hoàn toàn bộ lọc và badge `accountStatus` gán cứng trên domain khách hàng.
   - `mapCustomerDetail` sắp xếp lịch sử vé mới nhất lên đầu và đẩy mốc thời gian không hợp lệ xuống cuối.

---

## 4. User Flow

### `UC-15`: Tra cứu Đơn đặt & Khách hàng
- **Happy Path:**
  1. Admin mở `/(admin)/don-dat` → gọi 1 API `GET .../bookings` lấy bảng đơn, 7 tab số lượng và card thống kê trong ngày.
  2. Admin lọc theo tuyến, ngày khởi hành, từ khóa hoặc từ liên kết `tripId`/`customerId` (`DonDatFromParams`), mở `DonDatDetailDrawer` xem chi tiết hoặc hủy đơn kèm lý do.
  3. Admin sang `/(admin)/khach-hang` tìm khách theo tên/SĐT/email và xem lịch sử vé trong `KhachHangDetailModal`.
- **Edge Cases:**
  - Nhập khoảng ngày khởi hành ngược (`from > to`) → store tự động hoán đổi hợp lệ.
  - Hủy đơn đã hết hạn (`EXPIRED`) → Backend trả `409 Conflict`, modal hiển thị thông báo lỗi rõ ràng.

---

## 5. Acceptance Criteria

- [x] Màn Đơn đặt gọi 1 API duy nhất hiển thị đủ 7 tab, thống kê ngày VN chuẩn xác và hỗ trợ deep-link qua query params.
- [x] Hủy đơn bắt buộc lý do; khoảng ngày khởi hành tự chuẩn hóa nếu `from > to`.
- [x] Màn Khách hàng không hiển thị badge/bộ lọc giả và không gán nhầm ngày đặt gần nhất thành ngày tạo tài khoản.
- [x] Đã phủ Vitest: `list-bookings.test.ts`, `map-booking.test.ts`, `customers.test.ts`, `map-customer.test.ts`, `filters-stores.test.ts`, `khach-hang-table.test.tsx`, `khach-hang-filters.test.tsx`, `vn-date.test.ts`.
