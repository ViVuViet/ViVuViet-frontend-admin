# Bằng Chứng Kiểm Thử — FE Admin (`ViVuViet-frontend-admin`)

> **Ngày kiểm chứng:** 2026-12-21 (v4 R2 — đồng bộ BUG-04; vòng trước 2026-12-14)  
> **Phân hệ:** Cổng Quản trị (`ViVuViet-frontend-admin`)  
> **Ngăn xếp kiểm thử:** Next.js 16 · React 19 · Vitest 3.2.7 · jsdom · React Testing Library · MSW (`TZ=Asia/Ho_Chi_Minh`)

---

## 1. Tổng hợp kết quả Quality Gate tự động

| Kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest + RTL + MSW)** | `TZ=Asia/Ho_Chi_Minh npx vitest run` | **PASS (100%)** | **101/101 files** · **590/590 cases passed** (`0` fail, `0` skipped) — chạy lại 21/12/2026 |
| **Route Typegen + TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | `0` lỗi kiểu tĩnh (exit code `0`) — chạy lại 21/12/2026 |
| **ESLint** | `npm run lint` | **PASS** | `0` errors (`eslint` exit code `0`, vòng 14/12/2026) |
| **Production Static Build** | `npm run build` | **PASS** | `next build` exit code `0` (21/12/2026) |
| **Hồi quy (Regression)** | Đối chiếu `BUGS.md` & `docs/testing/test-plan.md` | **PASS** | Đã khóa bằng test cho toàn bộ `BUG-ADM-01..14` + `BUG-04` (thẻ thực thu, v4 R2 — 9 case) |

- **ESLint:** `0 errors, 0 warnings`.

---

## 2. Phân rã bằng chứng kiểm thử theo 3 tầng

Số liệu đối chiếu khớp 100% với [`docs/testing/test-plan.md`](./test-plan.md):

| Tầng kiểm thử | Số file | Số case | Phạm vi bao phủ |
|---|---:|---:|---|
| **Functional Test** | 45 | 343 | Logic thuần, validators, formatters, mappers, Zustand stores, `api/types`, pure hooks (không MSW) |
| **UI Test** | 44 | 200 | Component React thuần (`render` với React Testing Library, không MSW) |
| **Integration Test** | 12 | 47 | Tích hợp MSW/HTTP, Axios interceptors (`401` refresh & retry), session/auth hooks và component kết nối API |
| **Tổng cộng** | **101** | **590** | **100% Pass (0 fail, 0 skip)** |

---

## 3. Log thực thi thực tế từ terminal

### 3.1. Kết quả `npx next typegen` & `npx tsc --noEmit`

```text
$ npx next typegen
Generating route types...
✓ Types generated successfully

$ npx tsc --noEmit
(0 errors — exit code 0)
```

### 3.2. Kết quả `npm run lint`

```text
$ npm run lint
> vivuviet-frontend-admin@0.1.0 lint
> eslint
```

### 3.3. Kết quả `TZ=Asia/Ho_Chi_Minh npx vitest run` (99 files / 581 cases — vòng 14/12/2026)

```text
$ TZ=Asia/Ho_Chi_Minh npx vitest run
 RUN  v3.2.7 d:/2026.1/CNPM/ViVuViet-frontend-admin
 ✓ src/components/ui/form/__tests__/select.test.tsx (6 tests) 2099ms
   ✓ Select (component) > hiển thị placeholder khi chưa chọn  618ms
   ✓ Select (component) > mở danh sách và chọn một tùy chọn phát onChange  518ms
   ✓ Select (component) > điều hướng bàn phím: ArrowDown mở, Enter chọn tùy chọn active  517ms
 ✓ src/app/(admin)/khach-hang/_components/__tests__/khach-hang-table.test.tsx (8 tests) 2802ms
   ✓ KhachHangTable — bảng tài khoản khách hàng > email rỗng hiển thị dấu gạch dài thay vì dòng trống  707ms
   ✓ KhachHangTable — bảng tài khoản khách hàng > bấm vào nút 'Chi tiết' mở chi tiết đúng một lần (không nhân đôi qua click dòng)  434ms
   ✓ KhachHangTable — bảng tài khoản khách hàng > bấm tiêu đề 'Khách hàng' sắp xếp tăng rồi đảo chiều giảm  743ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-table.test.tsx (5 tests) 3172ms
   ✓ XeTable — bảng danh sách xe > xe ngưng sử dụng khóa nút 'Sơ đồ ghế'  1161ms
   ✓ XeTable — bảng danh sách xe > bấm các nút thao tác gọi đúng handler  1385ms
 ✓ src/components/ui/form/__tests__/time-picker.test.tsx (6 tests) 3095ms
   ✓ TimePicker (component) > hiển thị placeholder khi chưa có giá trị  736ms
   ✓ TimePicker (component) > chọn giờ khi chưa có phút → ghép phút 00  1083ms
   ✓ TimePicker (component) > chọn phút giữ nguyên giờ hiện có  374ms
   ✓ TimePicker (component) > nút Xóa phát onChange('') khi clearable  620ms
 ✓ src/components/ui/form/__tests__/date-picker.test.tsx (7 tests) 3236ms
   ✓ DatePicker (component) > chọn một ngày phát onChange theo ISO  1186ms
   ✓ DatePicker (component) > nút Hôm nay phát onChange với ngày hiện tại  620ms
   ✓ DatePicker (component) > precision 'year' hiển thị lưới năm và chọn được  764ms
 ✓ src/app/(admin)/don-dat/_components/__tests__/don-dat-cancel-modal.test.tsx (4 tests) 2921ms
   ✓ DonDatCancelModal — hủy đơn đặt vé > lý do rỗng thì báo lỗi tại chỗ và không gọi API  939ms
   ✓ DonDatCancelModal — hủy đơn đặt vé > nhập lý do hợp lệ gọi API và báo hoàn tất  1069ms
   ✓ DonDatCancelModal — hủy đơn đặt vé > API lỗi thì hiển thị thông điệp lỗi từ backend  851ms
 ✓ src/app/(auth)/_components/__tests__/login-form.test.tsx (4 tests) 7429ms
   ✓ LoginForm — đăng nhập quản trị > bỏ trống thông tin thì báo lỗi, không gọi API  870ms
   ✓ LoginForm — đăng nhập quản trị > sai thông tin đăng nhập thì hiển thị thông điệp lỗi từ backend  1977ms
   ✓ LoginForm — đăng nhập quản trị > đăng nhập thành công với quyền admin thì chuyển hướng /tong-quan  2533ms
   ✓ LoginForm — đăng nhập quản trị > tài khoản chưa kích hoạt thì bị chặn ngay tại form  2041ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-table.test.tsx (8 tests) 1653ms
   ✓ TaiXeTable — bảng danh sách tài xế > tài xế bị khóa hiển thị nhãn trạng thái và nút 'Mở khóa'  720ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-filters.test.tsx (5 tests) 1731ms
   ✓ XeFilters — bộ lọc danh sách xe > gõ từ khóa cập nhật search và đưa về trang 1  995ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-filters.test.tsx (4 tests) 1631ms
   ✓ TaiXeFilters — bộ lọc danh sách tài xế > gõ từ khóa cập nhật search và đưa về trang 1  851ms
   ✓ TaiXeFilters — bộ lọc danh sách tài xế > chọn trạng thái ánh xạ đúng giá trị enum backend (LOCKED)  465ms
 ✓ src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-toolbar.test.tsx (4 tests) 1233ms
   ✓ TuyenDuongToolbar — lọc danh sách tuyến > hiển thị nội dung đếm truyền vào qua role=status  508ms
   ✓ TuyenDuongToolbar — lọc danh sách tuyến > chọn trạng thái 'Tạm dừng' lưu giá trị paused  391ms
 ✓ src/app/(admin)/don-dat/_components/__tests__/don-dat-toolbar.test.tsx (6 tests) 1631ms
   ✓ DonDatToolbar — bộ lọc đơn đặt > hiển thị số đếm theo từng tab trạng thái  694ms
   ✓ DonDatToolbar — bộ lọc đơn đặt > gõ tìm kiếm cập nhật store.search  433ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-form-body.test.tsx (6 tests) 1892ms
   ✓ TaiXeFormBody — form tạo/sửa tài xế > submit form trống báo lỗi và KHÔNG gọi onSave  744ms
   ✓ TaiXeFormBody — form tạo/sửa tài xế > dữ liệu hợp lệ gọi onSave với giá trị đã chuẩn hóa  346ms
 ✓ src/app/(admin)/don-dat/_components/__tests__/don-dat-table.test.tsx (6 tests) 1252ms
   ✓ DonDatTable — bảng danh sách đơn đặt > đơn đã hoàn thành khóa nút Hủy  442ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-form-body.test.tsx (6 tests) 1429ms
   ✓ XeFormBody — form thêm/sửa xe > submit dữ liệu hợp lệ gọi onSave với giá trị đã trim  737ms
 ✓ src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-table.test.tsx (7 tests) 1805ms
   ✓ TuyenDuongTable — bảng danh sách tuyến đường > tuyến đang chạy có công tắc bật và nhãn 'Đang chạy'  714ms
   ✓ TuyenDuongTable — bảng danh sách tuyến đường > bấm công tắc gọi onToggle với tuyến tương ứng  421ms
 ✓ src/app/(admin)/khach-hang/_components/__tests__/khach-hang-filters.test.tsx (4 tests) 1874ms
   ✓ KhachHangFilters — bộ lọc danh sách khách hàng > gõ từ khóa cập nhật search và đưa về trang 1  1437ms
 ✓ src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-confirm-modal.test.tsx (5 tests) 1397ms
   ✓ TuyenDuongConfirmModal — xác nhận ngừng tuyến > bấm 'Ngừng tuyến' gọi onConfirm  828ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-detail-modal.test.tsx (11 tests) 2501ms
   ✓ TaiXeDetailModal — chi tiết tài xế > hiển thị thông tin cơ bản và ghi chú trạng thái  418ms
   ✓ TaiXeDetailModal — chi tiết tài xế > tài xế bị khóa hiển thị nút 'Mở khóa'  691ms
   ✓ TaiXeDetailModal — chi tiết tài xế > các nút thao tác gọi đúng handler  848ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-confirm-body.test.tsx (7 tests) 1940ms
   ✓ TaiXeConfirmBody — hộp xác nhận khóa/mở khóa/đặt lại mật khẩu > mode lock hiển thị mô tả và nhãn lý do khóa  494ms
   ✓ TaiXeConfirmBody — hộp xác nhận khóa/mở khóa/đặt lại mật khẩu > gõ ghi chú rồi xác nhận trả về đúng nội dung  898ms
 ✓ src/app/(admin)/don-dat/_components/__tests__/don-dat-detail-drawer.test.tsx (8 tests) 1235ms
   ✓ DonDatDetailDrawer — ngăn kéo chi tiết đơn đặt > đơn đã hoàn thành KHÔNG hiển thị nút Hủy đơn  542ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-delete-modal.test.tsx (5 tests) 1020ms
   ✓ XeDeleteModal — xác nhận xóa xe > bấm 'Xóa xe' gọi onConfirm  667ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-credential-modal.test.tsx (5 tests) 1712ms
   ✓ TaiXeCredentialModal — thông tin đăng nhập cấp một lần > sao chép thành công gọi onCopied(true) với nội dung đầy đủ  944ms
   ✓ TaiXeCredentialModal — thông tin đăng nhập cấp một lần > nút 'Xong' gọi onClose  316ms
 ✓ src/components/ui/__tests__/modal.test.tsx (4 tests) 1296ms
   ✓ Modal — UI hộp thoại quản trị > render tiêu đề, nội dung, footer và khoá cuộn nền  531ms
   ✓ Modal — UI hộp thoại quản trị > đóng bằng nút X, nút phủ và Escape  580ms
 ✓ src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-ket-qua-modal.test.tsx (2 tests) 724ms
   ✓ ChuyenSucoKetQuaModal — ghi nhận kết quả sự cố > thiếu biện pháp/kết quả thì báo lỗi và không gọi API  668ms
 ✓ src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-xu-ly-modal.test.tsx (2 tests) 746ms
   ✓ ChuyenSucoXuLyModal — nhận xử lý sự cố > thiếu người xử lý/biện pháp thì báo lỗi và không gọi API  680ms
 ✓ src/app/(admin)/khach-hang/_components/__tests__/khach-hang-detail-modal.test.tsx (8 tests) 1142ms
   ✓ KhachHangDetailModal — chi tiết khách hàng > liên kết 'Xem tất cả đơn đặt' mang đúng customerId trên query  495ms
   ✓ KhachHangDetailModal — chi tiết khách hàng > bấm nút đóng gọi onClose  300ms
 ✓ src/app/(admin)/tai-xe/_components/__tests__/tai-xe-error-state.test.tsx (2 tests) 904ms
   ✓ TaiXeErrorState — lỗi tải danh sách tài xế > hiển thị thông điệp lỗi và gọi onRetry  863ms
 ✓ src/app/(admin)/khach-hang/_components/__tests__/khach-hang-error-state.test.tsx (2 tests) 907ms
   ✓ KhachHangErrorState — lỗi tải danh sách khách hàng > hiển thị thông điệp lỗi và gọi onRetry khi bấm thử lại  834ms
 ✓ src/hooks/__tests__/use-admin-access.test.tsx (5 tests) 799ms
   ✓ useAdminAccess — trạng thái quyền vào khu quản trị > ACTIVE + COMPANY_ADMIN → ready  371ms
 ✓ src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-empty-state.test.tsx (2 tests) 652ms
   ✓ TuyenDuongEmptyState — trạng thái rỗng > variant no-routes hiển thị CTA thêm tuyến  530ms
 ✓ src/api/__tests__/interceptor.test.ts (14 tests) 589ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-empty-state.test.tsx (2 tests) 658ms
   ✓ XeEmptyState — trạng thái rỗng > variant no-vehicles hiển thị CTA thêm xe  541ms
 ✓ src/hooks/__tests__/use-company-bootstrap.test.tsx (4 tests) 590ms
 ✓ src/hooks/__tests__/use-session-refresh-loop.test.tsx (2 tests) 680ms
   ✓ useSessionRefresh — không làm mới lặp vô hạn > token ban đầu ngắn nhưng server trả TTL dài → chỉ refresh đúng một lần  376ms
 ✓ src/app/(admin)/khach-hang/_components/__tests__/khach-hang-empty-state.test.tsx (2 tests) 704ms
   ✓ KhachHangEmptyState — không có kết quả > hiển thị tiêu đề gợi ý và nút đặt lại bộ lọc  523ms
 ✓ src/app/(admin)/xe/_components/__tests__/xe-stats.test.tsx (2 tests) 572ms
   ✓ XeStats — thống kê đội xe > hiển thị đúng giá trị cho từng thẻ trạng thái  524ms
 ✓ src/components/ui/form/__tests__/text-area.test.tsx (4 tests) 530ms
   ✓ TextArea > render textarea với giá trị và placeholder  326ms
 ✓ src/app/(admin)/doanh-thu/_components/__tests__/recon-detail-modal.test.tsx (2 tests) 856ms
   ✓ ReconDetailModal — tiền từng khách đã đóng > hiển thị số tiền tài xế thực thu, không lấy giá vé  596ms
 ✓ src/hooks/__tests__/use-session-refresh.test.tsx (4 tests) 610ms
 ✓ src/app/(admin)/tong-quan/_components/__tests__/dash-states.test.tsx (4 tests) 846ms
   ✓ DashStates — trạng thái lỗi dashboard > không có lỗi thì hiển thị thông điệp mặc định  469ms
   ✓ DashStates — trạng thái lỗi dashboard > bấm 'Thử lại' gọi onReload  311ms
 ✓ src/components/ui/form/__tests__/form-field.test.tsx (3 tests) 747ms
   ✓ FormField / TextInput — ô nhập biểu mẫu > gõ chữ gọi onChange và forward ref tới input  634ms
 ✓ src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-error-state.test.tsx (2 tests) 914ms
   ✓ TuyenDuongErrorState — lỗi tải danh sách tuyến > hiển thị thông điệp lỗi và gọi onRetry  881ms
 ✓ src/components/ui/__tests__/toast.test.tsx (4 tests) 563ms
   ✓ Toast — thông báo tạm thời > hiển thị thông điệp trong vùng role=status  491ms
 ✓ src/hooks/__tests__/use-modal-behavior.test.tsx (7 tests) 150ms
 ✓ src/app/(admin)/tong-quan/_components/__tests__/top-routes-panel.test.tsx (3 tests) 224ms
 ✓ src/hooks/__tests__/use-admin-logout.test.tsx (2 tests) 279ms
 ✓ src/app/(admin)/tong-quan/_hooks/__tests__/use-tong-quan-dashboard.test.tsx (1 test) 305ms
 ✓ src/hooks/__tests__/use-select.test.tsx (12 tests) 137ms
 ✓ src/app/(admin)/tong-quan/_components/__tests__/today-trips-panel.test.tsx (3 tests) 236ms
 ✓ src/api/__tests__/method.test.ts (4 tests) 294ms
 ✓ src/app/(admin)/don-dat/_components/__tests__/don-dat-stats.test.tsx (4 tests) 375ms
 ✓ src/api/khach-hang/api/__tests__/customers.test.ts (2 tests) 261ms
 ✓ src/app/(admin)/tong-quan/_components/__tests__/open-incidents-panel.test.tsx (2 tests) 357ms
   ✓ OpenIncidentsPanel — sự cố đang mở > không có sự cố thì hiển thị trạng thái rỗng  321ms
 ✓ src/app/(admin)/tong-quan/_utils/__tests__/map-dashboard.test.ts (15 tests) 163ms
 ✓ src/app/(admin)/tong-quan/_components/__tests__/stat-card.test.tsx (4 tests) 283ms
 ✓ src/hooks/__tests__/use-time-picker.test.tsx (6 tests) 182ms
 ✓ src/hooks/__tests__/use-toast-lifecycle.test.tsx (4 tests) 94ms
 ✓ src/hooks/__tests__/use-popover-position.test.tsx (4 tests) 100ms
 ✓ src/hooks/__tests__/use-date-picker.test.tsx (16 tests) 181ms
 ✓ src/utils/__tests__/vn-date.test.ts (3 tests) 84ms
 ✓ src/app/(auth)/_components/__tests__/auth-gate.test.tsx (3 tests) 336ms
 ✓ src/hooks/__tests__/use-reveal.test.tsx (2 tests) 210ms
 ✓ src/global-states/__tests__/company-store-boundaries.test.ts (6 tests) 23ms
 ✓ src/app/(admin)/tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts (9 tests) 26ms
 ✓ src/app/(admin)/xe/_utils/__tests__/seat-layout.test.ts (15 tests) 31ms
 ✓ src/utils/__tests__/table.test.ts (4 tests) 19ms
 ✓ src/app/(admin)/xe/_utils/__tests__/xe-list.test.ts (7 tests) 50ms
 ✓ src/api/don-dat/api/__tests__/list-bookings.test.ts (1 test) 159ms
 ✓ src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-form.test.ts (12 tests) 40ms
 ✓ src/app/(admin)/tai-xe/_utils/__tests__/tai-xe.test.ts (9 tests) 31ms
 ✓ src/global-states/__tests__/session-store.test.ts (7 tests) 36ms
 ✓ src/app/(admin)/chuyen/_utils/__tests__/chuyen-lich.test.ts (15 tests) 34ms
 ✓ src/app/(admin)/chuyen/_utils/__tests__/chuyen-form.test.ts (15 tests) 35ms
 ✓ src/app/(admin)/doanh-thu/_utils/__tests__/map-recon-detail.test.ts (5 tests) 22ms
 ✓ src/global-states/__tests__/filters-stores.test.ts (11 tests) 28ms
 ✓ src/global-states/__tests__/doanh-thu-store-boundaries.test.ts (9 tests) 31ms
 ✓ src/global-states/__tests__/doanh-thu-store.test.ts (6 tests) 27ms
 ✓ src/app/(admin)/chuyen/_utils/__tests__/map-trip.test.ts (16 tests) 34ms
 ✓ src/app/(admin)/khach-hang/_utils/__tests__/map-customer.test.ts (9 tests) 30ms
 ✓ src/global-states/__tests__/company-store.test.ts (4 tests) 20ms
 ✓ src/app/(admin)/doanh-thu/_utils/__tests__/map-report.test.ts (6 tests) 22ms
 ✓ src/app/(admin)/xe/_utils/__tests__/xe-form.test.ts (7 tests) 21ms
 ✓ src/app/(admin)/chuyen/_utils/__tests__/chuyen-detail.test.ts (13 tests) 30ms
 ✓ src/app/(admin)/don-dat/_utils/__tests__/map-booking.test.ts (7 tests) 24ms
 ✓ src/app/(admin)/xe/_utils/__tests__/map-vehicle.test.ts (5 tests) 19ms
 ✓ src/global-states/__tests__/filters-stores-boundaries.test.ts (7 tests) 25ms
 ✓ src/api/client/__tests__/base.test.ts (4 tests) 27ms
 ✓ src/app/(admin)/tuyen-duong/_utils/__tests__/map-route.test.ts (5 tests) 20ms
 ✓ src/config/__tests__/storage.test.ts (7 tests) 24ms
 ✓ src/utils/__tests__/route-label-boundaries.test.ts (7 tests) 19ms
 ✓ src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-list.test.ts (5 tests) 17ms
 ✓ src/utils/__tests__/table-boundaries.test.ts (8 tests) 22ms
 ✓ src/api/auth/__tests__/admin-access.test.ts (5 tests) 19ms
 ✓ src/app/(admin)/khach-hang/_utils/__tests__/tach-email.test.ts (7 tests) 19ms
 ✓ src/api/__tests__/types.test.ts (5 tests) 21ms
 ✓ src/components/ui/form/__tests__/utils.test.ts (6 tests) 19ms
 ✓ src/utils/__tests__/route-label.test.ts (4 tests) 17ms
 ✓ src/api/__tests__/query-client-registry.test.ts (3 tests) 16ms
 Test Files  99 passed (99)
      Tests  581 passed (581)
   Start at  23:23:58
   Duration  172.16s (transform 105.06s, setup 224.47s, collect 197.84s, tests 72.03s, environment 437.55s, prepare 79.96s)
```

### 3.4. Vòng v4 R2 21/12/2026 — gói doanh-thu (W-ANH-05/06)

```text
$ npm test -- --run 'src/app/(admin)/doanh-thu' src/api/doanh-thu
 RUN  v3.2.7 /Users/phong/hust-bai-tap-or-code/nmCONGNGHEpm/v4/ViVuViet-frontend-admin

 ✓ src/api/doanh-thu/api/__tests__/get-revenue-overview.test.ts (2 tests) 10ms
 ✓ src/app/(admin)/doanh-thu/_utils/__tests__/map-recon-detail.test.ts (5 tests) 15ms
 ✓ src/app/(admin)/doanh-thu/_utils/__tests__/map-report.test.ts (8 tests) 13ms
 ✓ src/app/(admin)/doanh-thu/_components/__tests__/recon-detail-modal.test.tsx (2 tests) 356ms
 ✓ src/app/(admin)/doanh-thu/_components/__tests__/summary-cards.collected.test.tsx (5 tests) 419ms

 Test Files  5 passed (5)
      Tests  22 passed (22)
```

### 3.5. Vòng v4 R2 21/12/2026 — toàn repo + typegen/tsc + build

```text
$ npm test -- --run
 RUN  v3.2.7 /Users/phong/hust-bai-tap-or-code/nmCONGNGHEpm/v4/ViVuViet-frontend-admin

 Test Files  101 passed (101)
      Tests  590 passed (590)
   Start at  16:10:38
   Duration  88.51s

$ npx next typegen
✓ Types generated successfully
$ npx tsc --noEmit
(0 errors — exit code 0)

$ npm run build
(next build — exit code 0)
   ▲ Next.js 16.4.5 (Turbopack)
   ✓ Compiled successfully in 817ms
   ✓ Generating static pages using 7 workers (11/11) in 449ms
   ○  (Static)  prerendered as static content
```

---

## 4. Liên kết triển khai & tài liệu liên quan

- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-admin.pages.dev/
- **Backend Swagger UI (Render — mở trước 30–60s nếu server sleep):** https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html
- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Báo cáo lỗi & Regression Tests:** [`BUGS.md`](../../BUGS.md)
