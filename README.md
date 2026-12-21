# Vi Vu Việt — Cổng Quản trị (`ViVuViet-frontend-admin`)

Ứng dụng web **Cổng Quản trị Nhà xe** thuộc hệ thống đặt vé xe khách trực tuyến **Vi Vu Việt**, phục vụ quản trị viên nhà xe (`COMPANY_ADMIN`) quản lý tuyến đường, chuyến xe, phân công tài xế, đội xe, đơn đặt vé, khách hàng, doanh thu và xử lý sự cố theo mô hình Multi-Tenant gắn với `companyId`.

---

## Đường dẫn Production trực tuyến

| Dịch vụ / Cổng | Nền tảng | Đường dẫn |
|---|---|---|
| **Backend API** | Render (Free Tier) | https://vivuviet-backend-abq6.onrender.com/ |
| **Backend Swagger UI** | Render (Free Tier) | https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html |
| **Cổng Quản trị (Admin)** | Cloudflare Pages | https://vivuviet-frontend-admin.pages.dev/ |
| **Cổng Hành khách (User)** | Cloudflare Pages | https://vivuviet-frontend-user.pages.dev/ |
| **Cổng Tài xế (Driver)** | Cloudflare Pages | https://vivuviet-frontend-driver.pages.dev/ |

> **Lưu ý quan trọng cho giảng viên / người dùng thử nghiệm:**
> Backend được triển khai trên **Render Free Tier** (server không bật 24/7 và sẽ tự ngủ khi không có request). Vui lòng mở trước trang **Swagger UI** (https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html) và **đợi server khởi động xong (khoảng 1–2,5 phút cho đến khi Swagger UI tải hoàn tất)** rồi mới vào 3 cổng Frontend trên Cloudflare Pages (`admin`, `user`, `driver`) để sử dụng ổn định.

---

## Tài khoản mẫu để kiểm thử

- **Email:** `admin@vivuviet.vn`
- **Mật khẩu:** `Password123!`
- **Vai trò:** `COMPANY_ADMIN`

---

## Ngăn xếp công nghệ

- **Framework:** Next.js 16 (App Router, cấu hình `output: "export"` static export)
- **UI Library:** React 19 + TypeScript 5
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **State Management:** Zustand 5
- **Data Fetching & Caching:** TanStack React Query v5 + Axios
- **Testing:** Vitest 3 + React Testing Library + MSW

---

## Triển khai trên Cloudflare Pages

Dự án sử dụng chế độ static export của Next.js và triển khai trên **Cloudflare Pages**:

- **Build command:** `npm run build` (xuất thư mục tĩnh `out/`)
- **Build output directory:** `out`
- **Node.js version:** `22` (theo `.nvmrc`)
- **Biến môi trường:**

```env
NEXT_PUBLIC_API_BASE_URL=https://vivuviet-backend-abq6.onrender.com
```

---

## Cài đặt, chạy local & kiểm thử

Yêu cầu Node.js `22` (xem `.nvmrc`).

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy server phát triển (http://localhost:3000)
npm run dev
```

### Lệnh kiểm thử & kiểm tra mã nguồn

```bash
# Chạy unit test (Vitest)
npm run test

# Kiểm tra lint (ESLint)
npm run lint

# Kiểm tra kiểu TypeScript
npm run typecheck

# Build static export ra thư mục out/
npm run build
```

> **Trạng thái kiểm thử (V4, 21/12/2026):** Vitest **101 file / 590 case pass** (`0` fail, `0` skip),
> `npx next typegen && npx tsc --noEmit` sạch, `npm run build` exit 0.
> Bug review v4 `BUG-04` (thẻ "Doanh thu thực thu" dùng `collectedRevenue`/`collectedTickets`
> thay vì giá trị vé dự kiến) đã sửa và khóa hồi quy bằng 9 case test — xem [`BUGS.md`](BUGS.md).

---

## Tài liệu dự án

- [Kiến trúc hệ thống & Design Patterns](docs/ARCHITECTURE.md)
- [Ma trận truy vết yêu cầu (RTM)](docs/REQUIREMENTS_TRACEABILITY.md)
- [Đặc tả tính năng theo Sprint](docs/features/README.md)
- [Kế hoạch kiểm thử (Test Plan)](docs/testing/test-plan.md)
- [Theo dõi lỗi (BUGS.md)](BUGS.md)
