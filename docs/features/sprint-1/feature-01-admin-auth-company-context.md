# Feature 01 (FE Admin): Xác thực Multi-Tenant, SessionGate & Ngữ cảnh Nhà xe

- **Sprint:** Sprint 1 (Nền tảng & Quản lý danh mục)
- **Mã công việc:** `1.3` (`UC-02`)
- **Phụ thuộc:** Backend Feature 3 (`AuthController`, `MeController`)
- **Màn hình / Route:** `/(auth)` và lớp bảo vệ toàn bộ `/(admin)/*`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Pages & Layout Guards:**
  - `src/app/(auth)/page.tsx` — màn đăng nhập dành riêng cho quản trị viên nhà xe.
  - `src/components/layout/session-gate.tsx` — chặn và kiểm tra phiên trước khi render giao diện quản trị.
  - `src/components/layout/company-bootstrap.tsx` — nạp `GET /me/companies` và đồng bộ `companyId` vào `company-store`.
  - `src/components/layout/access-denied.tsx` & `admin-shell.tsx` — hiển thị màn chặn quyền kèm nút thử lại hoặc đăng xuất.
- **Hooks (`src/hooks/`):**
  - `use-session-gate.ts`, `use-admin-access.ts`, `use-company-bootstrap.ts`, `use-session-refresh.ts`, `use-admin-logout.ts`.
- **Zustand Stores (`src/global-states/`):**
  - `session-store.ts`, `company-store.ts` (`SELECTED_COMPANY`).
- **API Client (`src/api/`):**
  - `src/api/interceptor.ts`, `src/api/query-client-registry.ts`
  - `src/api/auth/{api,tanstack}/*` (`login`, `refresh`, `logout`, `get-me`)
  - `src/api/company/{api,tanstack}/*` (`get-my-companies`)

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `POST /auth/login` | Đăng nhập cổng quản trị | `{ wsRequest: { identifier, password } }` | Lưu token, gọi `GET /me`, kiểm tra `COMPANY_ADMIN` trước khi cho vào `/(admin)` |
| `GET /me` | Xác thực quyền & khôi phục phiên | — | `getAdminAccessDenial(me)` kiểm tra `accountStatus === "ACTIVE"` và có authority tiền tố `COMPANY_ADMIN:` |
| `GET /me/companies` | Lấy danh sách hãng xe quản trị | — | `CompanyBootstrap` chọn `companyId` mặc định hoặc khớp `SELECTED_COMPANY` đã lưu |
| `POST /auth/refresh` | Làm mới token chủ động & khi `401` | `{ wsRequest: { refreshToken } }` | Xoay vòng token; thất bại gọi `endSession()` xóa storage + store + `QueryClient` |
| `POST /auth/logout` | Đăng xuất & thu hồi phiên | `{ wsRequest: { refreshToken } }` (+ Bearer) | Xóa `session-store`, `company-store` và toàn bộ cache query |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-02` & `BR-04` (Kiểm soát truy cập `COMPANY_ADMIN`):**
   - `getAdminAccessDenial()` trả lý do từ chối nếu tài khoản chưa `ACTIVE` (`account-inactive`) hoặc không có quyền `COMPANY_ADMIN:<companyId>` (`no-company-admin`).
   - Khi `/me` lỗi mạng/server, `useAdminAccess` trả trạng thái `"error"` để UI hiển thị `AccessDenied` kèm nút `retry` thay vì khóa nhầm.
2. **`BR-03` (Làm mới token chủ động an toàn — `BUG-ADM-04`):**
   - `useSessionRefresh` đặt giãn cách tối thiểu `MIN_REFRESH_INTERVAL_MS = 30_000` ms nhằm tránh vòng lặp refresh liên tục khi `expiresAt = null` hoặc token sắp hết hạn.
   - `interceptor.ts` bắt cả HTTP `401` và envelope `code = INVALID_TOKEN` để tự động refresh 1 lần; thất bại thì `endSession()` xóa sạch phiên để `SessionGate` đẩy về `/(auth)`.
3. **Cô lập Tenant (`company-store`):** Mọi API nghiệp vụ đọc `companyId` từ `useCompanyStore`; khi logout phải xóa `SELECTED_COMPANY` để tránh dùng nhầm `companyId` giữa 2 tài khoản Admin.

---

## 4. User Flow

### `UC-02`: Đăng nhập Admin & Khởi tạo Ngữ cảnh Hãng
- **Happy Path:**
  1. Quản trị viên nhập `identifier` + `password` tại `/(auth)` → gọi `POST /auth/login`.
  2. `SessionGate` gọi `GET /me` (`useAdminAccess`) xác nhận `ACTIVE` + `COMPANY_ADMIN:<companyId>`.
  3. `CompanyBootstrap` gọi `GET /me/companies`, gắn `companyId` vào `company-store` và mở `AdminShell`.
- **Edge Cases:**
  - Tài khoản khách hàng hoặc tài xế đăng nhập vào cổng Admin → `AccessDenied` hiển thị thông báo không có quyền quản trị.
  - Tài khoản bị khóa (`SUSPENDED`) hoặc hết hạn refresh token → `endSession()` dọn phiên và đưa về `/(auth)`.

---

## 5. Acceptance Criteria

- [x] Chặn hoàn toàn tài khoản không có quyền `COMPANY_ADMIN` hoặc không ở trạng thái `ACTIVE`.
- [x] Không xảy ra vòng lặp gọi `/auth/refresh` khi `expiresAt` thiếu hoặc không hợp lệ (`BUG-ADM-04`).
- [x] Refresh thất bại xóa sạch token, `company-store`, `session-store` và `QueryClient` cache.
- [x] Đã phủ Vitest: `use-admin-access.test.tsx`, `use-company-bootstrap.test.tsx`, `use-session-refresh.test.tsx`, `use-session-refresh-loop.test.tsx`, `use-admin-logout.test.tsx`, `session-store.test.ts`, `company-store.test.ts`.
