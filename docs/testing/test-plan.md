# Test plan — Vi Vu Việt Admin (ViVuViet-frontend-admin) — Cổng quản trị

> Theo quy ước kỹ thuật và kiểm thử của dự án. Đã triển khai + chạy **Vitest** (functional + integration +
> UI component). Kết quả thực thi hiện tại (`npm run test`): **101 file / 590 case pass 100%**
> (v4 R2 21/12/2026; 0 fail, đã sửa toàn bộ bug `BUG-ADM-01..14` + `BUG-04` trong `BUGS.md`).

## 1. Mục tiêu & phạm vi

- **In-scope**: tiện ích thuần (`utils/table`, `utils/route-label`, `_utils/*`, pure hooks),
  Zustand store (session/company/filters/doanh-thu), lớp API (envelope + refresh + endpoints),
  hook tích hợp (`use-session-refresh`, `use-admin-access`, `use-company-bootstrap`),
  component UI (`Modal`, `Toast`, form field, bảng/lọc/drawer).
- **Out-of-scope**: `design/` (tài liệu tĩnh), E2E Playwright (§12), backend.
- Đặc thù: màn quản trị theo mô hình `_hooks/` + `_utils/` tách khỏi UI → test
  ưu tiên `_utils/` trước.

### 1.1. Phân loại ca kiểm thử theo 3 tầng (Functional / UI / Integration)

| Tầng kiểm thử | Số file | Số case | Tiêu chí phân loại |
|---|---:|---:|---|
| **Functional** | 45 | 343 | Logic thuần: `_utils/*`, `utils/*`, Zustand stores, `api/types`, `api/client/base`, `api/query-client-registry`, `admin-access`, và các hook UI thuần không dùng MSW (`use-date-picker`, `use-select`, `use-time-picker`, `use-modal-behavior`, `use-popover-position`, `use-toast-lifecycle`, `use-reveal`) |
| **UI** | 44 | 200 | Component React thuần (`render` với RTL, không MSW): `Modal`, `Toast`, `FormField`, `DatePicker`, `Select`, `TimePicker`, `TextArea`, bảng/lọc/modal/drawer của các màn `(admin)/*` & `AuthGate` |
| **Integration** | 12 | 47 | Kiểm thử tích hợp với MSW/HTTP: `interceptor`, `method`, `list-bookings`, `customers`, `use-session-refresh`, `use-session-refresh-loop`, `use-admin-access`, `use-admin-logout`, `use-company-bootstrap`, `use-tong-quan-dashboard`, `login-form`, `don-dat-cancel-modal` |
| **Tổng cộng** | **101** | **590** | Pass 100% (Vitest + jsdom + RTL + MSW) |

## 2. Tham chiếu

- `docs/ARCHITECTURE.md` (kiến trúc phân tầng, Zustand store, lớp API & interceptor, hook nghiệp vụ).
- Quy ước kỹ thuật và kiểm thử của dự án; theo dõi lỗi tại `BUGS.md`.
- Kiểu `src/api/**/types.ts`; route `(auth)`, `(admin)/*`.

## 3. Rủi ro & ưu tiên

| Rủi ro | Mức | Vì sao dễ vỡ |
|---|---|---|
| Cấu hình sơ đồ ghế xe | Cao | Giới hạn backend, clamps rows/cols, mã ghế |
| Tạo/sửa chuyến & phân công | Cao | Ràng buộc trạng thái DRAFT/SCHEDULED |
| Doanh thu & đối soát | Cao | Kỳ ngày, làm tròn %, dữ liệu thiếu |
| Phân quyền COMPANY_ADMIN | Cao | Tài khoản không hãng ACTIVE |
| Refresh token chủ động | Cao | `expiresIn` null → không refresh vô hạn |
| Map trạng thái dashboard/lịch | Trung bình | Enum backend lệch nhãn UI |

## 4. Môi trường

- Vitest + jsdom + RTL + MSW; `TZ=Asia/Ho_Chi_Minh`; `@` → `src`.
- Lệnh: `npm run test`, `npm run lint`, `npx tsc --noEmit`.
- Khi chạy song song dùng cổng 3200 (E2E); unit/integration không cần backend.

## 5. Chiến lược

- `utils/*` + `_utils/*`: boundary + error + dữ liệu xấu (ưu tiên ★ theo quy ước kiểm thử của dự án).
- Store: SSR-safe, hydrate, persist, reset, không rò rỉ giữa màn.
- API: envelope, 401 refresh, refresh fail; hook `use-session-refresh` (blocking/ngầm).
- UI: RTL cho Modal/Toast/FormField (role, keyboard, auto-dismiss).
- **KHÔNG test**: `design/`.

## 6. Test scenario

| ID | Scenario | Actor | Ưu tiên | Loại case |
|---|---|---|---|---|
| SC-01 | Đăng nhập admin hợp lệ → vào `(admin)` | COMPANY_ADMIN | P0 | Integration |
| SC-02 | Chặn tài khoản không COMPANY_ADMIN / chưa ACTIVE | — | P0 | Functional |
| SC-03 | Phiên hết hạn → refresh; refresh chết → logout | COMPANY_ADMIN | P0 | Integration |
| SC-04 | Tạo/sửa xe, cấu hình sơ đồ ghế | COMPANY_ADMIN | P0 | Functional+UI |
| SC-05 | Tạo/sửa tuyến đường | COMPANY_ADMIN | P1 | Functional |
| SC-06 | Tạo/sửa tài xế, khóa/mở, PATCH partial | COMPANY_ADMIN | P0 | Functional |
| SC-07 | Quản lý chuyến + phân công + lịch | COMPANY_ADMIN | P0 | Functional |
| SC-08 | Quản lý đơn đặt (map row/detail) | COMPANY_ADMIN | P1 | Functional |
| SC-09 | Khách hàng: tổng chi tiêu, lịch sử vé | COMPANY_ADMIN | P1 | Functional |
| SC-10 | Doanh thu theo kỳ + so sánh kỳ trước; thẻ thực thu = `collectedRevenue`/`collectedTickets`, dòng "chờ hoàn" cho vé hủy đã thu | COMPANY_ADMIN | P1 | Functional+UI |
| SC-11 | Dashboard KPI, top tài xế/tuyến, sự cố | COMPANY_ADMIN | P1 | Functional |
| SC-12 | Phân trang bảng (gap theory) | — | P1 | Functional |

## 7. Functional test case (trích)

| ID | Bước | Dữ liệu | Kết quả mong đợi | Truy vết |
|---|---|---|---|---|
| TC-01 | `pageIndexes(10,5)` | — | `[1,"gap",4,5,6,"gap",10]` | `utils/__tests__/table.test.ts` ★ |
| TC-02 | `routeLabel("","Vinh")` | — | `"Vinh"` | `utils/__tests__/route-label.test.ts` ★ |
| TC-03 | `validateSeatEditor` tên > 120 | — | lỗi `nameInvalid` | `xe/_utils/__tests__/seat-layout.test.ts` ★ |
| TC-04 | `seatLayoutFromResponse` seats rỗng | — | sơ đồ 5×3, cột giữa lối đi | seat-layout.test.ts |
| TC-05 | `validateXeForm` soCho `"1.5"` | — | **hiện hợp lệ → BUG-ADM-01** | `xe/_utils/__tests__/xe-form.test.ts` (`it.fails`) |
| TC-06 | `validateTuyenDuongForm` km `"abc"` | — | **hiện hợp lệ → BUG-ADM-02** | `tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts` (`it.fails`) |
| TC-07 | `validateTaiXeForm` mode edit chỉ trả field đổi | — | patch partial | `tai-xe/_utils/__tests__/tai-xe-form.test.ts` |
| TC-08 | `soNgayConLai/laSapHetHan/daHetHan` biên 45 ngày | — | đúng theo ngày pin | tai-xe.test.ts |
| TC-09 | `mapTrip` dùng nhãn suy từ khu vực | route.name lệch | `"Hà Nội → Vinh"` | `chuyen/_utils/__tests__/map-trip.test.ts` |
| TC-10 | `buildLichWindow` chuyến 04:30 | — | nới `from=240`, ô đầu `04:00` | chuyen-lich.test.ts |
| TC-11 | `mapBookingDetail` thiếu email/địa chỉ | — | `"—"`, `phanCong:null` | `don-dat/_utils/__tests__/map-booking.test.ts` |
| TC-12 | `mapCustomerDetail` sắp xếp vé mới nhất | — | mốc xấu xuống cuối | `khach-hang/_utils/__tests__/map-customer.test.ts` |
| TC-13 | `changeVsPrevious(-10)` | — | `"-10%"`, `down` | `doanh-thu/_utils/__tests__/map-report.test.ts` |
| TC-14 | `mapSummaryToKpis` tổng=0 | — | tỉ lệ `"—"` | `tong-quan/_utils/__tests__/map-dashboard.test.ts` |
| TC-15 | `mapRevenueReport` (overview) analytics có `cancelledCollectedRevenue/Tickets` | 200.000đ / 1 vé | map đúng; thiếu field → 0; KPI dự kiến vẫn `totalRevenue/totalTickets` | `doanh-thu/api/__tests__/get-revenue-overview.test.ts` (v4 R2) |
| TC-16 | `mapRevenueReport` (view-model) map 4 field thực thu | analytics 7.500.000đ/30 vé | `collected*`, `cancelledCollected*` đúng; thiếu → 0 | `doanh-thu/_utils/__tests__/map-report.test.ts` (v4 R2) |

## 8. UI test case

| ID | Màn/Element | Trạng thái | Hành động | Kết quả mong đợi | A11y |
|---|---|---|---|---|---|
| UI-01 | `Modal` | open/close/loading | X, nền, Escape, lồng nhau | gọi onClose đúng; Escape chỉ đóng modal trên | `role=dialog`, aria-modal, khoá scroll |
| UI-02 | `Toast` | null/success/error | chờ 3.2s, đổi toast | tự gọi onDone; dọn timer | `role=status`, aria-live |
| UI-03 | `FormField`/`TextInput` | default/invalid/hint | gõ, kiểm tra ref/label | label gắn input; `data-invalid` | label/hint |
| UI-04 | Đăng nhập `(auth)` | default/loading/lỗi | (E2E §12) | — | 320/768/1280 |
| UI-05 | `xe` modal ghế, `doanh-thu` bảng/biểu đồ | empty/loading/error | (E2E §12) | — | — |
| UI-06 | `SummaryCards` doanh-thu (BUG-04) | có/không dữ liệu thực thu | thẻ thực thu = `collectedRevenue` ≠ `ticketValue`; phụ đề "{collectedTickets} vé đã thu"; `cancelledCollectedRevenue > 0` → "· Trong đó vé đã hủy: … chờ hoàn"; report null → 0đ; "Giá vé trung bình" vẫn trên `ticketValue/tickets` | `doanh-thu/_components/__tests__/summary-cards.collected.test.tsx` (v4 R2) | — |

## 9. Integration test case

| ID | Đường đi | Giả lập | Kết quả mong đợi |
|---|---|---|---|
| IT-01 | `useSessionRefresh` `expiresAt=null` | MSW refresh 200 | làm mới ngay, lưu token mới |
| IT-02 | token còn hạn xa | MSW | không gọi refresh ngay |
| IT-03 | refresh thất bại | MSW 401 | logout, xoá token/cache, về `/` |
| IT-04 | không có token | — | không refresh |
| IT-05 | `getAdminAccessDenial` ACTIVE+authority | — | `null` (được phép) |
| IT-06 | chưa ACTIVE / thiếu authority | — | `account-inactive` / `no-company-admin` |
| IT-07 | session-store hydrate/login/logout | storage | persist đúng, logout xoá cả hãng |
| IT-08 | filters stores | — | đổi lọc về trang 1; reset đúng |

## 10. Test data

- Fixtures: `src/test/fixtures/{vehicles,drivers,trips,bookings,tickets,customers,routes,revenue}.ts`.
- `makeVehicle`, `makeSeatLayout`, `makeDriver`, `makeTrip/makeAssignment`,
  `makeBookingSummary/makeBookingDetail`, `makeCustomer/makeCustomerDetail`,
  `makeRoute`, `makeRevenueReport/makeDashboardSummary`.
- Ma trận biên: chuỗi rỗng/khoảng trắng/XSS-like; số `0/-1/NaN/Infinity/1.5`;
  ngày hôm nay/quá khứ/`"abc"`; danh sách rỗng/trùng; phân trang `0/1/6/7/vượt`;
  token thiếu/hết hạn/refresh chết; tài khoản thiếu hãng ACTIVE.

## 11. Entry/exit criteria

- **Entry**: devDeps test đã cài; `npm run lint` + `npx tsc --noEmit` xanh.
- **Exit** (cập nhật v4 R2 21/12/2026): **590/590 case pass (101 file)**; `npx next typegen && npx tsc --noEmit` sạch, `npm run build` exit 0; `BUG-04` + các bug `BUG-ADM` đã ghi `BUGS.md` kèm regression test; không `.skip`.

## 12. Lệch đã biết / rủi ro còn lại

- **BUG-ADM-01/02**: đã sửa (xem `BUGS.md`, regression test khóa xanh).
- **BUG-04** (thẻ thực thu): đã sửa trong v4 R2 21/12/2026 — xem `BUGS.md` mục 1.5, 9 case regression pass.
- E2E Playwright chưa chạy (thiếu browser/backend+seed) — bổ sung `tests/e2e/*`.
- Rủi ro thấp khác: `seatLayoutFromResponse` giữ cell ngoài giới hạn khi API trả
  toạ độ vượt `SEAT_LIMITS` (count ghế ≠ payload); `changeVsPrevious(Infinity)`
  ra `"+Infinity%"`; interceptor trả thông báo hết phiên bằng tiếng Anh
  (`SESSION_EXPIRED_MESSAGE`).
