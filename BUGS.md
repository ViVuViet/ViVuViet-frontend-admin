# Bug report — Vi Vu Việt Admin (ViVuViet-frontend-admin)

> **Cập nhật 21/12/2026 (V4):** sửa `BUG-04` — thẻ "Doanh thu thực thu"
> dùng `collectedRevenue`/`collectedTickets` thay vì `ticketValue`/`tickets`.
> `npm run test` **101 file / 590 case pass**, `npx next typegen && npx tsc --noEmit`
> sạch (exit 0), `npm run build` exit 0. Chi tiết ở mục 1.5.

> **Mốc trước V4 (11/12/2026 — đồng bộ 14/12/2026):** `npm run test` **99 file / 581 case pass**,
> `npx tsc --noEmit` sạch, `npm run lint` sạch, **không còn case `it.fails`**.
> Toàn bộ bug `BUG-ADM-05` → `BUG-ADM-14` đã được **sửa trong code** và có
> **regression test** đi kèm (chi tiết bên dưới). Quy trình kiểm thử hồi quy:
> đọc code → xác định code sai → sửa code + giữ/viết test làm bằng chứng.

---

## 1. Bug đã fix trong đợt 2026-12-11 — `BUG-ADM-05` → `BUG-ADM-14`

### BUG-ADM-05 — Nút "Làm mới"/"Thử lại" ở Tổng quan là no-op (invalidate sai key)

- **Vị trí**: `src/app/(admin)/tong-quan/_hooks/use-tong-quan-dashboard.ts`.
- **Nguyên nhân**: `reload()` invalidate các key bịa (`company-summary`, `company-trip-points`, …) trong khi 6 khối dùng chung key thật `["dashboard-overview", companyId, from, to]`.
- **Fix**: invalidate theo tiền tố `["dashboard-overview", companyId]` (khớp mọi biến thể `from/to`).
- **Regression**: `src/app/(admin)/tong-quan/_hooks/__tests__/use-tong-quan-dashboard.test.tsx`.

### BUG-ADM-06 — "Ngày tạo tài khoản" bị thay bằng ngày đặt vé gần nhất

- **Vị trí**: `src/api/khach-hang/api/get-customer.ts`.
- **Nguyên nhân**: backend chi tiết không trả ngày tạo tài khoản; code gán `createdAt: c.lastBookingAt` rồi UI ghi nhãn "Ngày tạo tài khoản".
- **Fix**: bỏ gán sai, để `createdAt/updatedAt = ""` → UI hiển thị "—" (`khach-hang-detail-modal.tsx`); bỏ tiền tố "Tham gia" khi không có ngày.
- **Regression**: `src/api/khach-hang/api/__tests__/customers.test.ts`.

### BUG-ADM-07 — `accountStatus` hardcode "ACTIVE" (bộ lọc chết + badge sai)

- **Vị trí**: `src/api/khach-hang/**`, `src/app/(admin)/khach-hang/**`, `src/global-states/khach-hang-filters-store.ts`.
- **Nguyên nhân**: backend `CompanyCustomerResponse` **không có** trường trạng thái tài khoản, nhưng FE gán cứng "ACTIVE" ⇒ lọc trạng thái khác luôn 0 kết quả, badge luôn "Đang hoạt động".
- **Fix**: theo đúng gợi ý "ẩn bộ lọc/badge nếu backend không cung cấp" — gỡ `accountStatus`/`UserAccountStatus`/`TrangThaiTaiKhoan` khỏi toàn bộ domain khách hàng; bỏ Select lọc trạng thái, cột "Trạng thái", badge + khối cảnh báo khoá ở chi tiết, CSS `.kh-warn` chết.
- **Regression**: `customers.test.ts` + `khach-hang/_utils/__tests__/map-customer.test.ts` + `khach-hang/_components/__tests__/{khach-hang-table,khach-hang-filters}.test.tsx`.

### BUG-ADM-08 — Form thêm/sửa Xe không chặn double-submit

- **Vị trí**: `use-xe-board.ts`, `use-xe-form.ts`, `xe-form-body.tsx`, `xe-form-modal.tsx`.
- **Fix**: thêm `saving` (guard trong `handleSave` + `handleSubmit`, disable nút "Huỷ"/"Lưu" + `is-loading`), mirror pattern `tai-xe`.
- **Regression**: `src/app/(admin)/xe/_components/__tests__/xe-form-body.test.tsx`.

### BUG-ADM-09 — Modal xoá Xe không chặn double-click

- **Vị trí**: `use-xe-board.ts`, `xe-delete-modal.tsx`.
- **Fix**: `deleting = deleteVehicle.isPending`, guard `handleDelete`, disable nút + đổi nhãn "Đang xóa...".
- **Regression**: `src/app/(admin)/xe/_components/__tests__/xe-delete-modal.test.tsx`.

### BUG-ADM-10 — Modal xử lý sự cố chuyến không chặn double-submit

- **Vị trí**: `use-chuyen-board.ts`, `chuyen-suco-xu-ly-modal.tsx`, `chuyen-suco-ket-qua-modal.tsx`, `chuyen-board.tsx`.
- **Fix**: thêm `sucoSaving` (OR `startIncidentMutation`/`resolveIncidentMutation` pending), guard 2 handler, truyền `submitting` xuống modal để disable nút + đổi nhãn.
- **Regression**: `src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-{xu-ly,ket-qua}-modal.test.tsx`.

### BUG-ADM-11 — Nhãn ngày thống kê đơn đặt lệch 1 ngày vào sáng sớm (UTC)

- **Vị trí**: `src/api/don-dat/api/list-bookings.ts`.
- **Fix**: thêm `src/utils/vn-date.ts` (`dateInTimeZone`) và dùng `dateInTimeZone(new Date(), "Asia/Ho_Chi_Minh")` thay `toISOString().slice(0,10)`.
- **Regression**: `src/utils/__tests__/vn-date.test.ts` + `src/api/don-dat/api/__tests__/list-bookings.test.ts` (case 00:30 giờ VN ≠ ngày UTC).

### BUG-ADM-12 — Tỉ lệ lấp ghế "Top tuyến" bị phóng đại 100×

> Phát hiện trong đợt rà soát mã nguồn lần hai (code audit trên `src/`).

- **Vị trí**: `src/app/(admin)/tong-quan/_utils/map-dashboard.ts` (`mapTopRoutes`).
- **Nguyên nhân**: backend đã trả `occupancyRate` **là phần trăm** (`Math.round(tickets*100/seats)`, `DashboardServiceImpl`), FE nhân thêm 100 ⇒ `75` → "7500%".
- **Fix**: `Math.round(route.occupancyRate)` (không nhân 100).
- **Regression**: `src/app/(admin)/tong-quan/_utils/__tests__/map-dashboard.test.ts` (75 → 75; 42.4 → 42).

### BUG-ADM-13 — Khoá "Sức chứa" theo sơ đồ ghế không bao giờ bật

> Phát hiện trong đợt audit thứ hai.

- **Vị trí**: `src/api/xe/api/types.ts`, `src/app/(admin)/xe/_utils/map-vehicle.ts`, `src/app/(admin)/xe/_data/vehicles.ts`, `xe-form-modal.tsx`.
- **Nguyên nhân**: FE đọc `vehicle.seatLayoutId`, nhưng backend `VehicleResponse` chỉ trả `hasSeatLayout`/`configuredSeatCount` ⇒ `capacityLocked` luôn `false`.
- **Fix**: dùng cờ `hasSeatLayout` (map sang `Xe.hasSeatLayout`) để khoá sức chứa khi xe đã cấu hình ghế.
- **Regression**: `src/app/(admin)/xe/_utils/__tests__/map-vehicle.test.ts`.

### BUG-ADM-14 — Badge "Lệnh phân công" giữ trạng thái cũ sau khi đổi tài xế

> Phát hiện trong đợt audit thứ hai.

- **Vị trí**: `src/app/(admin)/chuyen/_hooks/use-chuyen-board.ts` (`applyLocalOverride`), `src/app/(admin)/chuyen/_utils/map-trip.ts`.
- **Nguyên nhân**: khi lưu phân công, override giữ `trip.lenh` cũ; đổi tài xế nhưng badge vẫn "Đã nhận lệnh"/"Đã có mặt" (backend tạo phân công mới ở `ASSIGNED`).
- **Fix**: thêm `lenhSauPhanCong(driverChanged, coXeVaTaiXe, lenhHienTai)` mô phỏng đúng backend — đổi tài xế → "chưa nhận"; giữ nguyên tài xế → giữ trạng thái.
- **Regression**: `src/app/(admin)/chuyen/_utils/__tests__/map-trip.test.ts`.

---

## 1.5. BUG-04 (review v4, 2026-12-21) — Thẻ "Doanh thu thực thu" dùng giá trị vé dự kiến

- **Vị trí**: `src/app/(admin)/doanh-thu/_components/summary-cards.tsx`, `_utils/map-report.ts`, `src/api/doanh-thu/api/{get-revenue-overview.ts,types.ts}`.
- **Nguyên nhân**: thẻ "Doanh thu thực thu" lấy `report.ticketValue` (giá trị vé dự kiến) và "Vé đã thu" lấy `report.tickets` (vé dự kiến), trong khi backend đã trả số liệu thực thu thật `analytics.collectedRevenue`/`collectedTickets` ở API `/reports/revenue/overview`; view-model `DoanhThuReport` không mang các field này. Khi có đơn đã thu tiền của vé đã hủy, không hiển thị được phần "chờ hoàn".
- **Fix**: view-model `DoanhThuReport` thêm `collectedRevenue`, `collectedTickets`, `cancelledCollectedRevenue`, `cancelledCollectedTickets` (map từ `report.analytics`, thiếu → 0); `RevenueAnalyticsResponse` + mapper backend thêm 2 field `cancelledCollectedRevenue`/`cancelledCollectedTickets` (default 0); thẻ "Doanh thu thực thu" = `formatVND(collectedRevenue)` với phụ đề `"{collectedTickets} vé đã thu"`, và khi `cancelledCollectedRevenue > 0` thêm dòng `" · Trong đó vé đã hủy: {số tiền} chờ hoàn"`; thẻ "Vé đã thu" = `collectedTickets`. Thẻ "Giá vé trung bình" giữ nguyên tính trên `ticketValue/tickets` (giá trị vé dự kiến).
- **Regression**: `src/app/(admin)/doanh-thu/_components/__tests__/summary-cards.collected.test.tsx` (mới, 5 case), `src/app/(admin)/doanh-thu/_utils/__tests__/map-report.test.ts` (thêm 2 case), `src/api/doanh-thu/api/__tests__/get-revenue-overview.test.ts` (mới, 2 case) — **9 case khóa hồi quy BUG-04, pass 21/12/2026**.
- **Trạng thái**: **FIXED & LOCKED**.

---

## 2. Nghi vấn đợt rà soát — đã xác minh

- **Bộ lọc "Khởi hành từ" cho phép `from > to`** → **đã sửa**: `don-dat-filters-store.ts` `setDepartureRange` tự đảo khi `from > to`; `don-dat-toolbar.tsx` thêm `max={departureTo}` cho `ddTu`. Regression: `src/global-states/__tests__/filters-stores.test.ts`.
- **Toggle kích hoạt tuyến không chặn double-click** → **đã sửa**: `use-tuyen-duong-board.ts` guard `updateRoute.isPending`; `tuyen-duong-table.tsx` disable công tắc qua `toggling`. Regression: `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-table.test.tsx`.
- **Tab "Đã hủy" đếm cả `TERMINATED` nhưng bảng chỉ tải `CANCELLED`** → **không phải bug thật**: backend `Enums.TripStatus` chỉ có `DRAFT, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED` (không có `TERMINATED`), nên `/trips` và endpoint `status=CANCELLED` luôn khớp. FE giữ `TERMINATED` như nhánh dự phòng vô hại; đã sửa comment sai ở `use-cancelled-trips.ts`.

---

## 3. Bug BUG-ADM-01 → BUG-ADM-04 (đợt trước)

Đã fix, bằng chứng ở commit `fix: sửa các bug BUG-ADM-01..04 trong BUGS.md` + regression test:

- `BUG-ADM-01` — `xe/_utils/xe-form.ts`: thêm `!Number.isInteger(soCho)`. Test: `xe/_utils/__tests__/xe-form.test.ts`.
- `BUG-ADM-02` — `tuyen-duong/_utils/tuyen-duong-form.ts`: thêm `!Number.isFinite(km/min/price)`. Test: `tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts`.
- `BUG-ADM-03` — `tai-xe/_utils/tai-xe-list.ts`: `computePageCount` chặn `size <= 0`. Test: `tai-xe/_utils/__tests__/tai-xe-list.test.ts`.
- `BUG-ADM-04` — `hooks/use-session-refresh.ts`: giãn cách tối thiểu `MIN_REFRESH_INTERVAL_MS` (30s). Test: `hooks/__tests__/use-session-refresh-loop.test.tsx`.

---

## 4. Ghi nhận thêm (rủi ro thấp, chưa coi là bug)

- `xe/_utils/xe-form.ts` — `normalizePlate` chỉ `toLowerCase()` + bỏ khoảng trắng, không bỏ `-`/`.`; biển số khác dấu phân cách có thể lọt kiểm tra trùng. Backend kỳ vọng chuẩn hoá.
- `utils/table.ts` — `pageIndexes(NaN, page)` trả `[]`; `pageIndexes(Infinity, page)` chèn `Infinity`. Chỉ khi caller truyền `pageCount` không hợp lệ.
- `utils/route-label.ts` — `.filter(Boolean)` không trim; tên điểm toàn khoảng trắng vẫn được ghép.
- `chuyen/_data/chuyen.ts` — `gioSangPhut("")/"abc"` → `NaN`; `phutSangGio(NaN)` → `"NaN:NaN"`.
- `chuyen/_utils/chuyen-form.ts` — `pct(NaN)` trả `NaN`.
- `xe/_utils/map-vehicle.ts` — `STATUS_TO_TRANG_THAI[vehicle.status]` trả `undefined` nếu backend lọt trạng thái ngoài enum (TS đã chặn).
- `tuyen-duong/_data/tuyen-duong.ts` — `formatDuration(min)` với `min` âm/lẻ cho chuỗi lạ; form đã ràng buộc `min > 0`.
- `api/interceptor.ts` — khi phiên chết chỉ xoá store (không tự điều hướng); `SESSION_EXPIRED_MESSAGE` là tiếng Anh giữa UI tiếng Việt.
- `seatLayoutFromResponse` clamp `rows/cols` nhưng giữ `cells` ngoài giới hạn khi API trả toạ độ vượt `SEAT_LIMITS` ⇒ `countSeats()` có thể lệch `toSeatPayload()`.
- `changeVsPrevious(Infinity)` → `"+Infinity%"` (chỉ chặn `NaN`).
- `EMPTY_CHUYEN_FILTERS` là object dùng chung cho `reset()`; code hiện clone khi `setFilter` nên an toàn.
- **API doanh thu chết** (audit 2): `api/doanh-thu/api/get-revenue-report.ts`, `get-revenue-by-route.ts`, `get-revenue-reconciliation.ts` trỏ endpoint/param không có ở backend; cả 3 **không được import** (màn dùng `getRevenueOverviewAPI`) → chỉ là code chết dễ vỡ nếu nối lại.
- **`passengerTripStatus` suy từ `tickets[0]`** (`get-booking.ts`, `list-bookings.ts`): đơn nhiều vé lệch trạng thái có thể gán nhãn phụ sai; backend không trả field booking-level nên là xấp xỉ.

---

## 5. Lịch sử test

- Đợt bổ sung test component UI/hành vi: **93 file / 563 case pass**, không còn `it.fails` (gồm test cho `src/app/(admin)/{don-dat,khach-hang,tai-xe,tuyen-duong,xe,tong-quan}/_components/` và `src/app/(auth)/_components/`).
- Đợt fix bug 11/12/2026 (mốc 14/12/2026): thêm regression cho `BUG-ADM-05..14` + các nghi vấn ⇒ **99 file / 581 case pass**, `tsc` + `lint` sạch.
- Đợt V4 (21/12/2026): sửa `BUG-04` (mục 1.5) — thêm `summary-cards.collected.test.tsx` (5 case) + `get-revenue-overview.test.ts` (2 case), mở rộng `map-report.test.ts` lên 8 case ⇒ **101 file / 590 case pass**, `npx next typegen && npx tsc --noEmit` sạch, `npm run build` exit 0.
