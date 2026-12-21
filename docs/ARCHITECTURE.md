# Kiến Trúc Hệ Thống & Design Patterns (ViVuViet Frontend Admin)

> Ứng dụng **Cổng Quản Trị Nhà Xe (`ViVuViet-frontend-admin`)** — Next.js 16 (App Router) + React 19 + TypeScript + Zustand + TanStack Query + Axios, tích hợp Multi-Tenant RBAC theo `companyId` với `ViVuViet-backend`.

## 1. Component Diagram (Sơ đồ thành phần)

```mermaid
flowchart TD
    subgraph AppRouter["Presentation Layer — Next.js 16 App Router (9 Pages)"]
        Auth["/(auth)/page.tsx<br/>Đăng nhập Quản trị"]
        Dash["/(admin)/tong-quan/page.tsx<br/>Dashboard Tổng quan"]
        Routes["/(admin)/tuyen-duong/page.tsx<br/>Quản lý Tuyến đường"]
        Trips["/(admin)/chuyen/page.tsx<br/>Chuyến xe, Phân công & Sự cố"]
        Vehicles["/(admin)/xe/page.tsx<br/>Xe, Sơ đồ ghế & Giấy tờ"]
        Drivers["/(admin)/tai-xe/page.tsx<br/>Hồ sơ & Trạng thái Tài xế"]
        Bookings["/(admin)/don-dat/page.tsx<br/>Đơn đặt (7 tab) & Hủy vé"]
        Customers["/(admin)/khach-hang/page.tsx<br/>Khách hàng theo hãng"]
        Revenue["/(admin)/doanh-thu/page.tsx<br/>Báo cáo & Đối soát thực thu"]
    end

    subgraph LayoutGuards["Guards, Shell & Providers"]
        QueryProv["QueryProvider + query-client-registry"]
        SessionGate["SessionGate (useSessionGate + useAdminAccess)"]
        CompanyBoot["CompanyBootstrap (useCompanyBootstrap)"]
        AdminShell["AdminShell + AccessDenied + Toast/Modal"]
    end

    subgraph StateLayer["Global State Layer — Zustand Stores"]
        SessionStore["session-store.ts (user, tokens, logout)"]
        CompanyStore["company-store.ts (companyId đang chọn)"]
        FilterStores["chuyen-filters, don-dat-filters, xe-filters,<br/>tai-xe-filters, tuyen-duong-filters, khach-hang-filters, doanh-thu"]
    end

    subgraph DataLayer["API & Data Access Layer"]
        TanStack["TanStack Query Hooks<br/>(src/api/*/tanstack/use-*.ts)"]
        Modules["API Modules & Mappers<br/>(auth, company, area, tuyen-duong, chuyen,<br/>xe, tai-xe, don-dat, khach-hang, doanh-thu, tong-quan, admin)"]
        Interceptor["interceptor.ts<br/>(Envelope unwrap + Proactive/401 Refresh)"]
        Clients["AuthClient + NoAuthClient"]
    end

    BE[("ViVuViet Backend API<br/>/bus-companies/{companyId}/...")]

    AppRouter --> LayoutGuards
    AppRouter --> StateLayer
    AppRouter --> TanStack
    LayoutGuards --> StateLayer
    TanStack --> Modules
    Modules --> Clients
    Clients --> Interceptor
    Interceptor -->|HTTPS / JSON + Bearer JWT| BE
```

---

## 2. Kiến trúc phân tầng (Layered Admin Architecture)

| Tầng | Thư mục | Trách nhiệm |
|---|---|---|
| **Routing & Domain Modules** | `src/app/(auth)/`, `src/app/(admin)/*/` | 9 trang Next.js App Router, mỗi domain tách chặt `_components/` (UI thuần), `_hooks/` (orchestration board/modal/form), `_utils/` (mapper & validator thuần), `_data/` (constants & types). |
| **Access Guards & Shell** | `src/components/layout/`, `src/hooks/` | `SessionGate` + `useAdminAccess` kiểm tra `accountStatus === "ACTIVE"` và authority `COMPANY_ADMIN:<companyId>`. `CompanyBootstrap` đồng bộ `companyId` hợp lệ từ `GET /me/companies`. `useSessionRefresh` chủ động làm mới token định kỳ (`MIN_REFRESH_INTERVAL_MS = 30s`). |
| **Global State (Zustand)** | `src/global-states/` | `session-store` quản lý phiên; `company-store` lưu `SELECTED_COMPANY` phạm vi Multi-Tenant; 7 filter/report stores giữ bộ lọc và tự reset trang về 1 khi đổi tiêu chí lọc. |
| **Data Fetching (TanStack Query)** | `src/api/*/tanstack/`, `src/api/query-client-registry.ts` | Quản lý cache theo khóa có `companyId` (vd. `["dashboard-overview", companyId, from, to]`), hỗ trợ `invalidateQueries` theo prefix sau mọi thao tác CRUD/phân công/sự cố. |
| **HTTP Client & Interceptor** | `src/api/interceptor.ts`, `src/api/method.ts` | Gắn Bearer token từ `STORAGE_KEYS.ACCESS_TOKEN`, bóc `{ code, message, wsResponse }`, nhận diện lỗi `401` hoặc mã `INVALID_TOKEN` trong envelope để refresh 1 lần; thất bại thì `endSession()` xóa sạch store + cache. |
| **Shared UI & Utilities** | `src/components/ui/`, `src/utils/` | `Modal`, `Toast`, bộ form (`FormField`, `TextInput`, `Select`, `DatePicker`, `TimePicker`), phân trang (`utils/table.ts`), xử lý ngày giờ múi giờ Việt Nam (`utils/vn-date.ts`), ghép nhãn tuyến (`utils/route-label.ts`). |

---

## 3. Kiểm chứng Design Patterns trong mã nguồn

| # | Pattern | Cài đặt thực tế trong mã nguồn | Vị trí |
|---|---|---|---|
| 1 | **Gate & Guard Pattern** | `SessionGate` (`useSessionGate` + `useAdminAccess`) + `CompanyBootstrap` tạo chuỗi kiểm tra phân quyền Multi-Tenant trước khi render bất kỳ màn `/(admin)/*` nào. | `src/components/layout/{session-gate,company-bootstrap,access-denied}.tsx` |
| 2 | **Board Hook / Presenter Separation** | Tách toàn bộ nghiệp vụ CRUD, trạng thái modal, optimistic/loading guard (`saving`, `deleting`, `sucoSaving`) vào `use-*-board.ts` và form hooks, giúp `_components/` dễ test RTL. | `src/app/(admin)/*/_hooks/use-*.ts` |
| 3 | **Adapter / Pure Mapper Pattern** | Các hàm `mapTrip`, `mapVehicle`, `mapBookingDetail`, `mapCustomerDetail`, `mapDashboardSummary`, `mapReport` tách chuyển đổi DTO Backend sang ViewModel UI, chặn sai lệch timezone/số học (`BUG-ADM-11..14`). | `src/app/(admin)/*/_utils/*.ts` |
| 4 | **Interceptor & Session Registry** | `interceptor.ts` xử lý cả HTTP `401` lẫn envelope `INVALID_TOKEN`, gọi `getQueryClient()?.clear()` qua `query-client-registry.ts` để tránh rò rỉ dữ liệu giữa phiên. | `src/api/interceptor.ts`, `src/api/query-client-registry.ts` |
| 5 | **Multi-Tenant Scoped Store** | `useCompanyStore` cung cấp `companyId` tập trung cho mọi hook TanStack Query `/bus-companies/{companyId}/...` và tự xóa khi `logout()`. | `src/global-states/company-store.ts` |

---

## 5. Residual risk & thay đổi v4

- **Token lưu `localStorage` (residual risk):** `src/config/storage/index.ts` đọc/ghi `window.localStorage`; `session-store` lưu `accessToken`, `refreshToken`, `expiresAt` dưới `STORAGE_KEYS.*` (`vvv.auth.*`). Static export (`output: "export"`) không có server BFF để giữ cookie `HttpOnly`, nên token vẫn đọc được bằng JS nếu có XSS/lỗi dependency. Kế hoạch phase sau: chuyển refresh token sang cookie `HttpOnly` + `SameSite` qua backend/BFF, thêm CSP (hiện `next.config.ts` chưa cấu hình header CSP), giữ `endSession()`/`logout()` xóa token + `QueryClient` cache như hiện tại.
- **Mapping doanh thu v4 (`BUG-04`, 21/12/2026):** thẻ "Doanh thu thực thu" dùng `analytics.collectedRevenue` và thẻ "Vé đã thu" dùng `analytics.collectedTickets` (không dùng `ticketValue`/`tickets` dự kiến). Khi `cancelledCollectedRevenue > 0`, phụ đề thêm dòng "Trong đó vé đã hủy: … chờ hoàn" (dòng chờ hoàn cho vé hủy đã thu); `cancelledCollectedTickets` được map cùng nhưng chưa hiển thị riêng. `map-report.ts` map 4 field từ `report.analytics` (thiếu → 0); "Giá vé trung bình" giữ trên `ticketValue/tickets`.
- **API contract giữ nguyên:** không thêm endpoint; `GET /bus-companies/{id}/reports/revenue/overview` đọc thêm 2 field `analytics.cancelledCollectedRevenue`/`cancelledCollectedTickets` (mapper default 0). Test khóa hồi quy: `get-revenue-overview.test.ts`, `map-report.test.ts`, `summary-cards.collected.test.tsx`; tổng v4 **101 file / 590 case pass**, `tsc`/`build` 0 lỗi.
