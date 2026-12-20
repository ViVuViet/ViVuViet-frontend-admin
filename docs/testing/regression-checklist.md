# Regression Checklist (Chốt trước Release v1.0) — FE Cổng Quản trị (`ViVuViet-frontend-admin`)

- **Ngày kiểm chứng:** 14/12/2026
- **Phạm vi:** 9 màn hình (`/`, `/tong-quan`, `/tuyen-duong`, `/xe`, `/tai-xe`, `/chuyen`, `/don-dat`, `/khach-hang`, `/doanh-thu`) & toàn bộ `src/`
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-admin.pages.dev/

---

## 1. Cổng kiểm tra Regression trước Release

- [x] **Vitest Suite:** `TZ=Asia/Ho_Chi_Minh npx vitest run` chạy sạch **99/99 files · 581/581 cases pass (0 fail, 0 `.skip`, 0 `it.fails`)** theo báo cáo [`execution-report.md`](./execution-report.md).
- [x] **Static Analysis & TypeScript:** `npx next typegen && npx tsc --noEmit` đạt `0` lỗi kiểu tĩnh; `npm run lint` đạt `0` errors, `0` warnings.
- [x] **Production Static Export Build:** `npx next build --webpack` xuất sạch thư mục tĩnh `out/` (`11/11` routes) phục vụ Cloudflare Pages ([`docs/BUILD.md`](../BUILD.md)).
- [x] **RBAC Admin & Refresh Token Loop Prevention:** Chặn tài khoản không phải `COMPANY_ADMIN` hoặc chưa `ACTIVE`; `useSessionRefresh` tôn trọng `MIN_REFRESH_INTERVAL_MS = 30s` tránh vòng lặp vô hạn.
- [x] **Mutation Guards & Concurrency UI:** Chặn double-submit ở Form thêm/sửa Xe, Modal xóa Xe, Modal xử lý & kết quả Sự cố, Toggle kích hoạt Tuyến đường.
- [x] **Contract & Data Mapping Integrity:** Hiển thị đúng `occupancyRate`, `hasSeatLayout`, nhãn ngày thống kê theo múi giờ `Asia/Ho_Chi_Minh`, bỏ trường giả `accountStatus`, đồng bộ badge lệnh phân công khi đổi tài xế.
- [x] **API Contract & Deployment Env:** `.env.example` cấu hình `NEXT_PUBLIC_API_BASE_URL` trỏ `https://vivuviet-backend-abq6.onrender.com`.

---

## 2. Truy vết Bug -> Regression Test (`BUG-ADM-01` .. `BUG-ADM-14` + Nghi vấn đã chốt)

| Mã Bug | Nội dung lỗi đã khắc phục | Vị trí mã nguồn | File Regression Test đang khóa xanh | Trạng thái |
|---|---|---|---|---|
| `BUG-ADM-01` | `validateXeForm` chặn số chỗ không nguyên (`!Number.isInteger(soCho)`) | `src/app/(admin)/xe/_utils/xe-form.ts` | `src/app/(admin)/xe/_utils/__tests__/xe-form.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-02` | `validateTuyenDuongForm` chặn `NaN`/`Infinity` (`!Number.isFinite`) | `src/app/(admin)/tuyen-duong/_utils/tuyen-duong-form.ts` | `src/app/(admin)/tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-03` | `computePageCount` chặn chia cho `size <= 0` | `src/app/(admin)/tai-xe/_utils/tai-xe-list.ts` | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-list.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-04` | `useSessionRefresh` giãn cách tối thiểu `30s` tránh loop refresh | `src/hooks/use-session-refresh.ts` | `src/hooks/__tests__/use-session-refresh-loop.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-05` | Nút Làm mới/Thử lại Tổng quan invalidate đúng key `["dashboard-overview", companyId]` | `src/app/(admin)/tong-quan/_hooks/use-tong-quan-dashboard.ts` | `src/app/(admin)/tong-quan/_hooks/__tests__/use-tong-quan-dashboard.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-06` | Bỏ gán sai `createdAt = c.lastBookingAt` ở chi tiết Khách hàng | `src/api/khach-hang/api/get-customer.ts` | `src/api/khach-hang/api/__tests__/customers.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-07` | Gỡ bỏ hoàn toàn bộ lọc/badge `accountStatus` cứng không có ở backend | `src/api/khach-hang/**`, `src/app/(admin)/khach-hang/**` | `src/api/khach-hang/api/__tests__/customers.test.ts`, `map-customer.test.ts`, `khach-hang-table.test.tsx`, `khach-hang-filters.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-08` | Form thêm/sửa Xe khóa double-submit qua state `saving` | `use-xe-board.ts`, `xe-form-body.tsx` | `src/app/(admin)/xe/_components/__tests__/xe-form-body.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-09` | Modal xóa Xe khóa double-click (`deleting = deleteVehicle.isPending`) | `use-xe-board.ts`, `xe-delete-modal.tsx` | `src/app/(admin)/xe/_components/__tests__/xe-delete-modal.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-10` | Modal xử lý & kết quả Sự cố chặn double-submit (`sucoSaving`) | `use-chuyen-board.ts`, `chuyen-suco-{xu-ly,ket-qua}-modal.tsx` | `chuyen-suco-xu-ly-modal.test.tsx`, `chuyen-suco-ket-qua-modal.test.tsx` | **FIXED & LOCKED** |
| `BUG-ADM-11` | Nhãn ngày thống kê đơn đặt dùng `dateInTimeZone(..., "Asia/Ho_Chi_Minh")` | `src/utils/vn-date.ts`, `src/api/don-dat/api/list-bookings.ts` | `src/utils/__tests__/vn-date.test.ts`, `src/api/don-dat/api/__tests__/list-bookings.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-12` | Bỏ nhân 100 ở `mapTopRoutes` do backend đã trả `occupancyRate` theo `%` | `src/app/(admin)/tong-quan/_utils/map-dashboard.ts` | `src/app/(admin)/tong-quan/_utils/__tests__/map-dashboard.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-13` | Khóa "Sức chứa" theo `hasSeatLayout` thực của backend | `src/app/(admin)/xe/_utils/map-vehicle.ts` | `src/app/(admin)/xe/_utils/__tests__/map-vehicle.test.ts` | **FIXED & LOCKED** |
| `BUG-ADM-14` | Cập nhật `lenhSauPhanCong` về "chưa nhận" khi đổi tài xế trên chuyến | `src/app/(admin)/chuyen/_hooks/use-chuyen-board.ts`, `map-trip.ts` | `src/app/(admin)/chuyen/_utils/__tests__/map-trip.test.ts` | **FIXED & LOCKED** |
| `Audit-Range` | `don-dat-filters-store` tự đảo biên `from > to` trên bộ lọc khởi hành | `src/global-states/don-dat-filters-store.ts` | `src/global-states/__tests__/filters-stores.test.ts` | **FIXED & LOCKED** |
| `Audit-Toggle` | Công tắc bật/tạm dừng Tuyến khóa double-click qua `updateRoute.isPending` | `use-tuyen-duong-board.ts`, `tuyen-duong-table.tsx` | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-table.test.tsx` | **FIXED & LOCKED** |

---

## 3. Kịch bản hồi quy luồng chính (Core Admin Flows)

- [x] **Đăng nhập Quản trị & Context Hãng:** Đăng nhập `COMPANY_ADMIN` -> nạp `/me` + context hãng -> vào `/tong-quan` hiển thị KPI, Top tuyến, Chuyến hôm nay & Sự cố đang mở.
- [x] **Quản lý Tuyến, Xe & Sơ đồ ghế:** Tạo/sửa tuyến đường, bật/tạm dừng tuyến; thêm/sửa/xóa xe, cấu hình ma trận ghế đúng giới hạn backend và khóa sức chứa khi đã có sơ đồ ghế.
- [x] **Quản lý Tài xế, Chuyến & Sự cố:** Tạo tài xế mới (hiển thị modal thông tin đăng nhập một lần), khóa/mở khóa/reset mật khẩu; tạo chuyến, phân xe + tài xế, mở bán và xử lý sự cố `OPEN -> IN_PROGRESS -> RESOLVED`.
- [x] **Đơn đặt, Khách hàng & Doanh thu:** Xem danh sách/chi tiết đơn đặt, hủy đơn có lý do; tra cứu lịch sử khách hàng; xem báo cáo doanh thu thực thu và đối soát theo chuyến.

---

## 4. Liên kết tài liệu liên quan

- **Báo cáo lỗi chi tiết:** [`BUGS.md`](../../BUGS.md)
- **Báo cáo thực thi kiểm thử:** [`docs/testing/execution-report.md`](./execution-report.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Kế hoạch kiểm thử:** [`docs/testing/test-plan.md`](./test-plan.md)
