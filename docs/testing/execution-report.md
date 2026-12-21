# Báo Cáo Thực Thi Kiểm Thử — FE Cổng Quản trị (`ViVuViet-frontend-admin`)

- **Ngày thực thi:** 21/12/2026 (cập nhật V4 — đồng bộ BUG-04; mốc trước đó: 14/12/2026)
- **Môi trường:** Next.js 16.4.5, React 19.3.0, TypeScript 5, Vitest 3.2.7 + React Testing Library + MSW (`jsdom`, `TZ=Asia/Ho_Chi_Minh`)
- **Lệnh kiểm chứng tự động:** `TZ=Asia/Ho_Chi_Minh npx vitest run`
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-admin.pages.dev/

---

## 1. Tổng hợp kết quả theo tầng kiểm thử (Vitest)

| Tầng kiểm thử | Số file | Tổng ca | Pass | Fail | Skipped | Tỷ lệ |
|---|---:|---:|---:|---:|---:|---:|
| **Functional Test** | 45 | 343 | 343 | 0 | 0 | 100% |
| **UI Test** | 44 | 200 | 200 | 0 | 0 | 100% |
| **Integration Test** | 12 | 47 | 47 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **101** | **590** | **590** | **0** | **0** | **100%** |

---

## 2. Kết quả Quality Gate & Tích hợp Live

| Hạng mục | Lệnh / Phạm vi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest)** | `TZ=Asia/Ho_Chi_Minh npx vitest run` | **PASS** | **101/101 files** · **590/590 cases pass** (`0` fail, `0` skipped) — chạy lại 21/12/2026 |
| **Route Typegen & TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | 0 lỗi kiểu tĩnh (exit code `0`) — chạy lại 21/12/2026 |
| **ESLint** | `npm run lint` | **PASS** | 0 errors, 0 warnings (vòng 14/12/2026) |
| **Production Static Build** | `npm run build` | **PASS** | `next build` exit code `0` (21/12/2026); vòng 14/12/2026: xuất 11/11 static routes (`out/`) |
| **Regression Coverage** | Đối chiếu [`BUGS.md`](../../BUGS.md) & [`regression-checklist.md`](./regression-checklist.md) | **PASS** | `BUG-ADM-01..14` + `BUG-04` (thẻ thực thu, V4) đã sửa & khóa hồi quy 100% |
| **Live Cloudflare Pages + Render BE** | `https://vivuviet-frontend-admin.pages.dev/` ↔ `vivuviet-backend-abq6.onrender.com` | **PASS** | HTTP `200 OK`, kết nối API thực tế qua Render Swagger / CORS ổn định |

---

## 3. Chi tiết thực thi từng file kiểm thử (101 files / 590 cases)

| # | Tầng | File kiểm thử | Số ca | Pass | Fail | Thời gian (ms) | Trạng thái |
|---|---|---|---:|---:|---:|---:|---|
| 1 | Functional | `src/api/__tests__/query-client-registry.test.ts` | 3 | 3 | 0 | 10 | PASS |
| 2 | Functional | `src/api/__tests__/types.test.ts` | 5 | 5 | 0 | 43 | PASS |
| 3 | Functional | `src/api/auth/__tests__/admin-access.test.ts` | 5 | 5 | 0 | 28 | PASS |
| 4 | Functional | `src/api/client/__tests__/base.test.ts` | 4 | 4 | 0 | 21 | PASS |
| 5 | Functional | `src/api/doanh-thu/api/__tests__/get-revenue-overview.test.ts` | 2 | 2 | 0 | 90 | PASS |
| 6 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-detail.test.ts` | 13 | 13 | 0 | 141 | PASS |
| 7 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-form.test.ts` | 15 | 15 | 0 | 68 | PASS |
| 8 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/chuyen-lich.test.ts` | 15 | 15 | 0 | 61 | PASS |
| 9 | Functional | `src/app/(admin)/chuyen/_utils/__tests__/map-trip.test.ts` | 16 | 16 | 0 | 33 | PASS |
| 10 | Functional | `src/app/(admin)/doanh-thu/_utils/__tests__/map-recon-detail.test.ts` | 5 | 5 | 0 | 65 | PASS |
| 11 | Functional | `src/app/(admin)/doanh-thu/_utils/__tests__/map-report.test.ts` | 8 | 8 | 0 | 59 | PASS |
| 12 | Functional | `src/app/(admin)/don-dat/_utils/__tests__/map-booking.test.ts` | 7 | 7 | 0 | 26 | PASS |
| 13 | Functional | `src/app/(admin)/khach-hang/_utils/__tests__/map-customer.test.ts` | 9 | 9 | 0 | 20 | PASS |
| 14 | Functional | `src/app/(admin)/khach-hang/_utils/__tests__/tach-email.test.ts` | 7 | 7 | 0 | 35 | PASS |
| 15 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-form.test.ts` | 12 | 12 | 0 | 79 | PASS |
| 16 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-list.test.ts` | 5 | 5 | 0 | 18 | PASS |
| 17 | Functional | `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe.test.ts` | 9 | 9 | 0 | 33 | PASS |
| 18 | Functional | `src/app/(admin)/tong-quan/_utils/__tests__/map-dashboard.test.ts` | 15 | 15 | 0 | 217 | PASS |
| 19 | Functional | `src/app/(admin)/tuyen-duong/_utils/__tests__/map-route.test.ts` | 5 | 5 | 0 | 29 | PASS |
| 20 | Functional | `src/app/(admin)/tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts` | 9 | 9 | 0 | 20 | PASS |
| 21 | Functional | `src/app/(admin)/xe/_utils/__tests__/map-vehicle.test.ts` | 5 | 5 | 0 | 17 | PASS |
| 22 | Functional | `src/app/(admin)/xe/_utils/__tests__/seat-layout.test.ts` | 15 | 15 | 0 | 28 | PASS |
| 23 | Functional | `src/app/(admin)/xe/_utils/__tests__/xe-form.test.ts` | 7 | 7 | 0 | 200 | PASS |
| 24 | Functional | `src/app/(admin)/xe/_utils/__tests__/xe-list.test.ts` | 7 | 7 | 0 | 114 | PASS |
| 25 | Functional | `src/components/ui/form/__tests__/utils.test.ts` | 6 | 6 | 0 | 16 | PASS |
| 26 | Functional | `src/config/__tests__/storage.test.ts` | 7 | 7 | 0 | 39 | PASS |
| 27 | Functional | `src/global-states/__tests__/company-store-boundaries.test.ts` | 6 | 6 | 0 | 40 | PASS |
| 28 | Functional | `src/global-states/__tests__/company-store.test.ts` | 4 | 4 | 0 | 53 | PASS |
| 29 | Functional | `src/global-states/__tests__/doanh-thu-store-boundaries.test.ts` | 9 | 9 | 0 | 47 | PASS |
| 30 | Functional | `src/global-states/__tests__/doanh-thu-store.test.ts` | 6 | 6 | 0 | 98 | PASS |
| 31 | Functional | `src/global-states/__tests__/filters-stores-boundaries.test.ts` | 7 | 7 | 0 | 32 | PASS |
| 32 | Functional | `src/global-states/__tests__/filters-stores.test.ts` | 11 | 11 | 0 | 27 | PASS |
| 33 | Functional | `src/global-states/__tests__/session-store.test.ts` | 7 | 7 | 0 | 97 | PASS |
| 34 | Functional | `src/hooks/__tests__/use-date-picker.test.tsx` | 16 | 16 | 0 | 347 | PASS |
| 35 | Functional | `src/hooks/__tests__/use-modal-behavior.test.tsx` | 7 | 7 | 0 | 317 | PASS |
| 36 | Functional | `src/hooks/__tests__/use-popover-position.test.tsx` | 4 | 4 | 0 | 146 | PASS |
| 37 | Functional | `src/hooks/__tests__/use-reveal.test.tsx` | 2 | 2 | 0 | 98 | PASS |
| 38 | Functional | `src/hooks/__tests__/use-select.test.tsx` | 12 | 12 | 0 | 314 | PASS |
| 39 | Functional | `src/hooks/__tests__/use-time-picker.test.tsx` | 6 | 6 | 0 | 334 | PASS |
| 40 | Functional | `src/hooks/__tests__/use-toast-lifecycle.test.tsx` | 4 | 4 | 0 | 69 | PASS |
| 41 | Functional | `src/utils/__tests__/route-label-boundaries.test.ts` | 7 | 7 | 0 | 19 | PASS |
| 42 | Functional | `src/utils/__tests__/route-label.test.ts` | 4 | 4 | 0 | 12 | PASS |
| 43 | Functional | `src/utils/__tests__/table-boundaries.test.ts` | 8 | 8 | 0 | 26 | PASS |
| 44 | Functional | `src/utils/__tests__/table.test.ts` | 4 | 4 | 0 | 24 | PASS |
| 45 | Functional | `src/utils/__tests__/vn-date.test.ts` | 3 | 3 | 0 | 49 | PASS |
| 46 | UI | `src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-ket-qua-modal.test.tsx` | 2 | 2 | 0 | 804 | PASS |
| 47 | UI | `src/app/(admin)/chuyen/_components/__tests__/chuyen-suco-xu-ly-modal.test.tsx` | 2 | 2 | 0 | 679 | PASS |
| 48 | UI | `src/app/(admin)/doanh-thu/_components/__tests__/recon-detail-modal.test.tsx` | 2 | 2 | 0 | 1069 | PASS |
| 49 | UI | `src/app/(admin)/doanh-thu/_components/__tests__/summary-cards.collected.test.tsx` | 5 | 5 | 0 | 881 | PASS |
| 50 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-detail-drawer.test.tsx` | 8 | 8 | 0 | 1378 | PASS |
| 51 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-stats.test.tsx` | 4 | 4 | 0 | 427 | PASS |
| 52 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-table.test.tsx` | 6 | 6 | 0 | 1248 | PASS |
| 53 | UI | `src/app/(admin)/don-dat/_components/__tests__/don-dat-toolbar.test.tsx` | 6 | 6 | 0 | 1414 | PASS |
| 54 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-detail-modal.test.tsx` | 8 | 8 | 0 | 612 | PASS |
| 55 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-empty-state.test.tsx` | 2 | 2 | 0 | 452 | PASS |
| 56 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-error-state.test.tsx` | 2 | 2 | 0 | 461 | PASS |
| 57 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-filters.test.tsx` | 4 | 4 | 0 | 710 | PASS |
| 58 | UI | `src/app/(admin)/khach-hang/_components/__tests__/khach-hang-table.test.tsx` | 8 | 8 | 0 | 2843 | PASS |
| 59 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-confirm-body.test.tsx` | 7 | 7 | 0 | 1401 | PASS |
| 60 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-credential-modal.test.tsx` | 5 | 5 | 0 | 932 | PASS |
| 61 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-detail-modal.test.tsx` | 11 | 11 | 0 | 1540 | PASS |
| 62 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-error-state.test.tsx` | 2 | 2 | 0 | 507 | PASS |
| 63 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-filters.test.tsx` | 4 | 4 | 0 | 861 | PASS |
| 64 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-form-body.test.tsx` | 6 | 6 | 0 | 1420 | PASS |
| 65 | UI | `src/app/(admin)/tai-xe/_components/__tests__/tai-xe-table.test.tsx` | 8 | 8 | 0 | 1914 | PASS |
| 66 | UI | `src/app/(admin)/tong-quan/_components/__tests__/dash-states.test.tsx` | 4 | 4 | 0 | 586 | PASS |
| 67 | UI | `src/app/(admin)/tong-quan/_components/__tests__/open-incidents-panel.test.tsx` | 2 | 2 | 0 | 278 | PASS |
| 68 | UI | `src/app/(admin)/tong-quan/_components/__tests__/stat-card.test.tsx` | 4 | 4 | 0 | 166 | PASS |
| 69 | UI | `src/app/(admin)/tong-quan/_components/__tests__/today-trips-panel.test.tsx` | 3 | 3 | 0 | 324 | PASS |
| 70 | UI | `src/app/(admin)/tong-quan/_components/__tests__/top-routes-panel.test.tsx` | 3 | 3 | 0 | 300 | PASS |
| 71 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-confirm-modal.test.tsx` | 5 | 5 | 0 | 1992 | PASS |
| 72 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-empty-state.test.tsx` | 2 | 2 | 0 | 517 | PASS |
| 73 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-error-state.test.tsx` | 2 | 2 | 0 | 477 | PASS |
| 74 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-table.test.tsx` | 7 | 7 | 0 | 1907 | PASS |
| 75 | UI | `src/app/(admin)/tuyen-duong/_components/__tests__/tuyen-duong-toolbar.test.tsx` | 4 | 4 | 0 | 821 | PASS |
| 76 | UI | `src/app/(admin)/xe/_components/__tests__/xe-delete-modal.test.tsx` | 5 | 5 | 0 | 654 | PASS |
| 77 | UI | `src/app/(admin)/xe/_components/__tests__/xe-empty-state.test.tsx` | 2 | 2 | 0 | 673 | PASS |
| 78 | UI | `src/app/(admin)/xe/_components/__tests__/xe-filters.test.tsx` | 5 | 5 | 0 | 1827 | PASS |
| 79 | UI | `src/app/(admin)/xe/_components/__tests__/xe-form-body.test.tsx` | 6 | 6 | 0 | 970 | PASS |
| 80 | UI | `src/app/(admin)/xe/_components/__tests__/xe-stats.test.tsx` | 2 | 2 | 0 | 700 | PASS |
| 81 | UI | `src/app/(admin)/xe/_components/__tests__/xe-table.test.tsx` | 5 | 5 | 0 | 1816 | PASS |
| 82 | UI | `src/app/(auth)/_components/__tests__/auth-gate.test.tsx` | 3 | 3 | 0 | 133 | PASS |
| 83 | UI | `src/components/ui/__tests__/modal.test.tsx` | 4 | 4 | 0 | 1316 | PASS |
| 84 | UI | `src/components/ui/__tests__/toast.test.tsx` | 4 | 4 | 0 | 404 | PASS |
| 85 | UI | `src/components/ui/form/__tests__/date-picker.test.tsx` | 7 | 7 | 0 | 1380 | PASS |
| 86 | UI | `src/components/ui/form/__tests__/form-field.test.tsx` | 3 | 3 | 0 | 510 | PASS |
| 87 | UI | `src/components/ui/form/__tests__/select.test.tsx` | 6 | 6 | 0 | 1782 | PASS |
| 88 | UI | `src/components/ui/form/__tests__/text-area.test.tsx` | 4 | 4 | 0 | 523 | PASS |
| 89 | UI | `src/components/ui/form/__tests__/time-picker.test.tsx` | 6 | 6 | 0 | 1390 | PASS |
| 90 | Integration | `src/api/__tests__/interceptor.test.ts` | 14 | 14 | 0 | 909 | PASS |
| 91 | Integration | `src/api/__tests__/method.test.ts` | 4 | 4 | 0 | 593 | PASS |
| 92 | Integration | `src/api/don-dat/api/__tests__/list-bookings.test.ts` | 1 | 1 | 0 | 52 | PASS |
| 93 | Integration | `src/api/khach-hang/api/__tests__/customers.test.ts` | 2 | 2 | 0 | 441 | PASS |
| 94 | Integration | `src/app/(admin)/don-dat/_components/__tests__/don-dat-cancel-modal.test.tsx` | 4 | 4 | 0 | 2838 | PASS |
| 95 | Integration | `src/app/(admin)/tong-quan/_hooks/__tests__/use-tong-quan-dashboard.test.tsx` | 1 | 1 | 0 | 521 | PASS |
| 96 | Integration | `src/app/(auth)/_components/__tests__/login-form.test.tsx` | 4 | 4 | 0 | 3145 | PASS |
| 97 | Integration | `src/hooks/__tests__/use-admin-access.test.tsx` | 5 | 5 | 0 | 587 | PASS |
| 98 | Integration | `src/hooks/__tests__/use-admin-logout.test.tsx` | 2 | 2 | 0 | 472 | PASS |
| 99 | Integration | `src/hooks/__tests__/use-company-bootstrap.test.tsx` | 4 | 4 | 0 | 838 | PASS |
| 100 | Integration | `src/hooks/__tests__/use-session-refresh-loop.test.tsx` | 2 | 2 | 0 | 662 | PASS |
| 101 | Integration | `src/hooks/__tests__/use-session-refresh.test.tsx` | 4 | 4 | 0 | 535 | PASS |

---

## 4. Tài liệu kiểm thử & build liên quan

- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Danh mục kiểm tra hồi quy:** [`docs/testing/regression-checklist.md`](./regression-checklist.md)
- **Báo cáo lỗi:** [`BUGS.md`](../../BUGS.md)
- **Bằng chứng Build Production:** [`docs/BUILD.md`](../BUILD.md)
