# Báo Cáo Thực Thi Kiểm Thử — FE Cổng Quản trị (`ViVuViet-frontend-admin`)

- **Ngày thực thi:** 14/12/2026
- **Môi trường:** Next.js 16.4.5, React 19.3.0, TypeScript 5, Vitest 3.2.7 + React Testing Library + MSW (`jsdom`, `TZ=Asia/Ho_Chi_Minh`)
- **Lệnh kiểm chứng tự động:** `TZ=Asia/Ho_Chi_Minh npx vitest run`
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-admin.pages.dev/

---

## 1. Tổng hợp kết quả theo tầng kiểm thử (Vitest)

| Tầng kiểm thử | Số file | Tổng ca | Pass | Fail | Skipped | Tỷ lệ |
|---|---:|---:|---:|---:|---:|---:|
| **Functional Test** | 44 | 339 | 339 | 0 | 0 | 100% |
| **UI Test** | 43 | 195 | 195 | 0 | 0 | 100% |
| **Integration Test** | 12 | 47 | 47 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **99** | **581** | **581** | **0** | **0** | **100%** |

---

## 2. Kết quả Quality Gate & Tích hợp Live

| Hạng mục | Lệnh / Phạm vi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest)** | `TZ=Asia/Ho_Chi_Minh npx vitest run` | **PASS** | **99/99 files** · **581/581 cases pass** (`0` fail, `0` skipped) |
| **Route Typegen & TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | 0 lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | 0 errors, 0 warnings |
| **Production Static Build** | `npx next build --webpack` | **PASS** | Xuất sạch 11/11 static routes (`out/`) phục vụ Cloudflare Pages |
| **Regression Coverage** | Đối chiếu [`BUGS.md`](../../BUGS.md) & [`regression-checklist.md`](./regression-checklist.md) | **PASS** | `BUG-ADM-01..14` đã sửa & khóa hồi quy 100% |
| **Live Cloudflare Pages + Render BE** | `https://vivuviet-frontend-admin.pages.dev/` ↔ `vivuviet-backend-abq6.onrender.com` | **PASS** | HTTP `200 OK`, kết nối API thực tế qua Render Swagger / CORS ổn định |

---

## 3. Chi tiết thực thi từng file kiểm thử (99 files / 581 cases)

| # | Tầng | File kiểm thử | Số ca | Pass | Fail | Thời gian (ms) | Trạng thái |
|---|---|---|---:|---:|---:|---:|---|
| 1 | Functional | `src/api/__tests__/query-client-registry.test.ts` | 3 | 3 | 0 | 7 | PASS |
| 2 | Functional | `src/api/__tests__/types.test.ts` | 5 | 5 | 0 | 12 | PASS |
| 3 | Functional | `src/api/auth/__tests__/admin-access.test.ts` | 5 | 5 | 0 | 12 | PASS |
| 4 | Functional | `src/api/client/__tests__/base.test.ts` | 4 | 4 | 0 | 16 | PASS |
| 5 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-detail.test.ts` | 13 | 13 | 0 | 22 | PASS |
| 6 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-form.test.ts` | 15 | 15 | 0 | 22 | PASS |
| 7 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-lich.test.ts` | 15 | 15 | 0 | 28 | PASS |
| 8 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/map-trip.test.ts` | 16 | 16 | 0 | 25 | PASS |
| 9 | Functional | `src/app/(admin)/doanh-thu/_utils/__tests__/map-recon-detail.test.ts` | 5 | 5 | 0 | 13 | PASS |
| 10 | Functional | `src/app/(admin)/doanh-thu/_utils/__tests__/map-report.test.ts` | 6 | 6 | 0 | 13 | PASS |
| 11 | Functional | `src/app/(admin)/don-dat/_utils/__tests__/map-booking.test.ts` | 7 | 7 | 0 | 16 | PASS |
| 12 | Functional | `src/app/(admin)/khach-hang/_utils/__tests__/map-customer.test.ts` | 9 | 9 | 0 | 17 | PASS |
| 13 | Functional | `src/app/(admin)/khach-hang/_utils/__tests__/tach-email.test.ts` | 7 | 7 | 0 | 11 | PASS |
| 14 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-form.test.ts` | 12 | 12 | 0 | 25 | PASS |
| 15 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-list.test.ts` | 5 | 5 | 0 | 7 | PASS |
| 16 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe.test.ts` | 9 | 9 | 0 | 23 | PASS |
| 17 | Functional | `src/app/(admin)/tong-quan/_utils/__tests__/map-dashboard.test.ts` | 15 | 15 | 0 | 105 | PASS |
| 18 | Functional | `src/app/(admin)/tuyen-duong/_utils/__tests__/map-route.test.ts` | 5 | 5 | 0 | 13 | PASS |
| 19 | Functional | `src/app/(admin)/tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts` | 9 | 9 | 0 | 17 | PASS |
| 20 | Functional | `src/app/(admin)/xe/_utils/__tests__/map-vehicle.test.ts` | 5 | 5 | 0 | 11 | PASS |
| 21 | Functional | `src/app/(admin)/xe/_utils/__tests__/seat-layout.test.ts` | 15 | 15 | 0 | 26 | PASS |
| 22 | Functional | `src/app/(admin)/xe/_utils/__tests__/xe-form.test.ts` | 7 | 7 | 0 | 13 | PASS |
| 23 | Functional | `src/app/(admin)/xe/_utils/__tests__/xe-list.test.ts` | 7 | 7 | 0 | 40 | PASS |
| 24 | Functional | `src/components/ui/form/__tests__/utils.test.ts` | 6 | 6 | 0 | 11 | PASS |
| 25 | Functional | `src/config/__tests__/storage.test.ts` | 7 | 7 | 0 | 15 | PASS |
| 26 | Functional | `src/global-states/__tests__/company-store-boundaries.test.ts` | 6 | 6 | 0 | 13 | PASS |
| 27 | Functional | `src/global-states/__tests__/company-store.test.ts` | 4 | 4 | 0 | 11 | PASS |
| 28 | Functional | `src/global-states/__tests__/doanh-thu-store-boundaries.test.ts` | 9 | 9 | 0 | 23 | PASS |
| 29 | Functional | `src/global-states/__tests__/doanh-thu-store.test.ts` | 6 | 6 | 0 | 19 | PASS |
| 30 | Functional | `src/global-states/__tests__/filters-stores-boundaries.test.ts` | 7 | 7 | 0 | 16 | PASS |
| 31 | Functional | `src/global-states/__tests__/filters-stores.test.ts` | 11 | 11 | 0 | 20 | PASS |
| 32 | Functional | `src/global-states/__tests__/session-store.test.ts` | 7 | 7 | 0 | 25 | PASS |
| 33 | Functional | `src/hooks/__tests__/use-date-picker.test.tsx` | 16 | 16 | 0 | 191 | PASS |
| 34 | Functional | `src/hooks/__tests__/use-modal-behavior.test.tsx` | 7 | 7 | 0 | 95 | PASS |
| 35 | Functional | `src/hooks/__tests__/use-popover-position.test.tsx` | 4 | 4 | 0 | 57 | PASS |
| 36 | Functional | `src/hooks/__tests__/use-reveal.test.tsx` | 2 | 2 | 0 | 138 | PASS |
| 37 | Functional | `src/hooks/__tests__/use-select.test.tsx` | 12 | 12 | 0 | 143 | PASS |
| 38 | Functional | `src/hooks/__tests__/use-time-picker.test.tsx` | 6 | 6 | 0 | 74 | PASS |
| 39 | Functional | `src/hooks/__tests__/use-toast-lifecycle.test.tsx` | 4 | 4 | 0 | 80 | PASS |
| 40 | Functional | `src/utils/__tests__/route-label-boundaries.test.ts` | 7 | 7 | 0 | 11 | PASS |
| 41 | Functional | `src/utils/__tests__/route-label.test.ts` | 4 | 4 | 0 | 7 | PASS |
| 42 | Functional | `src/utils/__tests__/table-boundaries.test.ts` | 8 | 8 | 0 | 20 | PASS |
| 43 | Functional | `src/utils/__tests__/table.test.ts` | 4 | 4 | 0 | 11 | PASS |
| 44 | Functional | `src/utils/__tests__/vn-date.test.ts` | 3 | 3 | 0 | 50 | PASS |
| 45 | UI | `src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-ket-qua-modal.test.tsx` | 2 | 2 | 0 | 1047 | PASS |
| 46 | UI | `src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-xu-ly-modal.test.tsx` | 2 | 2 | 0 | 863 | PASS |
| 47 | UI | `src/app/(admin)/doanh-thu/_components/__tests__/recon-detail-modal.test.tsx` | 2 | 2 | 0 | 840 | PASS |
| 48 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-detail-drawer.test.tsx` | 8 | 8 | 0 | 1033 | PASS |
| 49 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-stats.test.tsx` | 4 | 4 | 0 | 211 | PASS |
| 50 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-table.test.tsx` | 6 | 6 | 0 | 1841 | PASS |
| 51 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-toolbar.test.tsx` | 6 | 6 | 0 | 2102 | PASS |
| 52 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-detail-modal.test.tsx` | 8 | 8 | 0 | 1285 | PASS |
| 53 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-empty-state.test.tsx` | 2 | 2 | 0 | 735 | PASS |
| 54 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-error-state.test.tsx` | 2 | 2 | 0 | 810 | PASS |
| 55 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-filters.test.tsx` | 4 | 4 | 0 | 1307 | PASS |
| 56 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-table.test.tsx` | 8 | 8 | 0 | 2184 | PASS |
| 57 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-confirm-body.test.tsx` | 7 | 7 | 0 | 2070 | PASS |
| 58 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-credential-modal.test.tsx` | 5 | 5 | 0 | 1326 | PASS |
| 59 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-detail-modal.test.tsx` | 11 | 11 | 0 | 1358 | PASS |
| 60 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-error-state.test.tsx` | 2 | 2 | 0 | 812 | PASS |
| 61 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-filters.test.tsx` | 4 | 4 | 0 | 2095 | PASS |
| 62 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-form-body.test.tsx` | 6 | 6 | 0 | 2125 | PASS |
| 63 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-table.test.tsx` | 8 | 8 | 0 | 1657 | PASS |
| 64 | UI | `src/app/(admin)/tong-quan/_components/__tests__/dash-states.test.tsx` | 4 | 4 | 0 | 857 | PASS |
| 65 | UI | `src/app/(admin)/tong-quan/_components/__tests__/open-incidents-panel.test.tsx` | 2 | 2 | 0 | 141 | PASS |
| 66 | UI | `src/app/(admin)/tong-quan/_components/__tests__/stat-card.test.tsx` | 4 | 4 | 0 | 175 | PASS |
| 67 | UI | `src/app/(admin)/tong-quan/_components/__tests__/today-trips-panel.test.tsx` | 3 | 3 | 0 | 150 | PASS |
| 68 | UI | `src/app/(admin)/tong-quan/_components/__tests__/top-routes-panel.test.tsx` | 3 | 3 | 0 | 215 | PASS |
| 69 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-confirm-modal.test.tsx` | 5 | 5 | 0 | 1194 | PASS |
| 70 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-empty-state.test.tsx` | 2 | 2 | 0 | 932 | PASS |
| 71 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-error-state.test.tsx` | 2 | 2 | 0 | 928 | PASS |
| 72 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-table.test.tsx` | 7 | 7 | 0 | 1850 | PASS |
| 73 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-toolbar.test.tsx` | 4 | 4 | 0 | 2350 | PASS |
| 74 | UI | `src/app/(admin)/xe/_components/__tests__/xe-delete-modal.test.tsx` | 5 | 5 | 0 | 1556 | PASS |
| 75 | UI | `src/app/(admin)/xe/_components/__tests__/xe-empty-state.test.tsx` | 2 | 2 | 0 | 862 | PASS |
| 76 | UI | `src/app/(admin)/xe/_components/__tests__/xe-filters.test.tsx` | 5 | 5 | 0 | 2178 | PASS |
| 77 | UI | `src/app/(admin)/xe/_components/__tests__/xe-form-body.test.tsx` | 6 | 6 | 0 | 1980 | PASS |
| 78 | UI | `src/app/(admin)/xe/_components/__tests__/xe-stats.test.tsx` | 2 | 2 | 0 | 595 | PASS |
| 79 | UI | `src/app/(admin)/xe/_components/__tests__/xe-table.test.tsx` | 5 | 5 | 0 | 3007 | PASS |
| 80 | UI | `src/app/(auth)/_components/__tests__/auth-gate.test.tsx` | 3 | 3 | 0 | 223 | PASS |
| 81 | UI | `src/components/ui/__tests__/modal.test.tsx` | 4 | 4 | 0 | 1040 | PASS |
| 82 | UI | `src/components/ui/__tests__/toast.test.tsx` | 4 | 4 | 0 | 464 | PASS |
| 83 | UI | `src/components/ui/form/__tests__/date-picker.test.tsx` | 7 | 7 | 0 | 2500 | PASS |
| 84 | UI | `src/components/ui/form/__tests__/form-field.test.tsx` | 3 | 3 | 0 | 531 | PASS |
| 85 | UI | `src/components/ui/form/__tests__/select.test.tsx` | 6 | 6 | 0 | 2350 | PASS |
| 86 | UI | `src/components/ui/form/__tests__/text-area.test.tsx` | 4 | 4 | 0 | 621 | PASS |
| 87 | UI | `src/components/ui/form/__tests__/time-picker.test.tsx` | 6 | 6 | 0 | 2423 | PASS |
| 88 | Integration | `src/api/__tests__/interceptor.test.ts` | 14 | 14 | 0 | 679 | PASS |
| 89 | Integration | `src/api/__tests__/method.test.ts` | 4 | 4 | 0 | 180 | PASS |
| 90 | Integration | `src/api/don-dat/api/__tests__/list-bookings.test.ts` | 1 | 1 | 0 | 47 | PASS |
| 91 | Integration | `src/api/khach-hang/api/__tests__/customers.test.ts` | 2 | 2 | 0 | 126 | PASS |
| 92 | Integration | `src/app/(admin)/don-dat/_components/__tests__/don-dat-cancel-modal.test.tsx` | 4 | 4 | 0 | 2789 | PASS |
| 93 | Integration | `src/app/(admin)/tong-quan/_hooks/__tests__/use-tong-quan-dashboard.test.tsx` | 1 | 1 | 0 | 349 | PASS |
| 94 | Integration | `src/app/(auth)/_components/__tests__/login-form.test.tsx` | 4 | 4 | 0 | 5837 | PASS |
| 95 | Integration | `src/hooks/__tests__/use-admin-access.test.tsx` | 5 | 5 | 0 | 784 | PASS |
| 96 | Integration | `src/hooks/__tests__/use-admin-logout.test.tsx` | 2 | 2 | 0 | 295 | PASS |
| 97 | Integration | `src/hooks/__tests__/use-company-bootstrap.test.tsx` | 4 | 4 | 0 | 521 | PASS |
| 98 | Integration | `src/hooks/__tests__/use-session-refresh-loop.test.tsx` | 2 | 2 | 0 | 641 | PASS |
| 99 | Integration | `src/hooks/__tests__/use-session-refresh.test.tsx` | 4 | 4 | 0 | 589 | PASS |

---

## 4. Tài liệu kiểm thử & build liên quan

- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Danh mục kiểm tra hồi quy:** [`docs/testing/regression-checklist.md`](./regression-checklist.md)
- **Báo cáo lỗi:** [`BUGS.md`](../../BUGS.md)
- **Bằng chứng Build Production:** [`docs/BUILD.md`](../BUILD.md)
