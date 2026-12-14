# TESTS-AGENTS.MD — Vi Vu Việt Admin (ViVuViet-frontend-admin) — Cổng quản trị

> Tài liệu quy tắc **kiểm thử** cho repo này. Đọc kèm `AGENTS.md` (quy tắc code).
> Mọi quy tắc trong `AGENTS.md` vẫn áp dụng; file này chỉ bổ sung phần test.
> Folder `design/` là thiết kế tĩnh tham khảo — **không test, không import**
> (`AGENTS.md` §3).

Đối tượng repo: FE quản trị (Next.js 16 App Router + React 19 + Tailwind v4 +
Zustand + axios + TanStack Query). Backend thật ở `../ViVuViet-backend`.

Đặc thù repo: nhiều màn quản trị (dashboard, chuyến, tuyến, xe, tài xế, đơn đặt,
khách hàng, doanh thu), mỗi màn theo mô hình **hook-nghiệp-vụ tách khỏi UI**
(`AGENTS.md` §7.3) → test nhắm vào `_hooks/` và `_utils/` trước, UI sau.

---

## 0. Nguyên tắc vàng (BẮT BUỘC, đọc trước mọi thứ)

> Đây là phần quan trọng nhất. Vi phạm các nguyên tắc này = task test bị coi là
> chưa hoàn thành, dù CI xanh.

### 0.1. Test phải PHƠI BÀY điểm yếu, không phải để xanh (bug-first)

- Mục tiêu của test **không phải** là "chạy xanh cho vui", mà là **tìm ra bug,
  lỗ hổng logic, biên sai, luồng lỗi chưa xử lý**. Suite test toàn happy path
  xanh 100% là suite **vô dụng**.
- Mỗi feature/suite mới **phải** phủ tối thiểu các nhóm (xem checklist §6):
  1. **Happy path** 2. **Error path** (API lỗi, 401/403, envelope code ≠ 0)
  3. **Boundary** (0/1/rỗng/max/vượt max/âm/null/NaN)
  4. **Dữ liệu xấu** (thiếu trường, chuỗi lạ, sai kiểu)
  5. **Quyền** (admin có/không hãng ACTIVE, sai role, phiên chết)
  6. **Đồng thời / vòng lặp** (double-submit, race refresh 401, retry).
- Case khiến code hiện tại fail → **nghi vấn bug thật**. Ghi thành regression và
  xử lý theo §7; **tuyệt đối không** nới assertion / `.skip()` để né.
- Cấm "green washing": xoá/`.skip` case khó; mock trả về đúng thứ rồi assert lại
  mock; test implementation nội bộ thay vì hành vi; assert `toBeTruthy()` tràn lan.

### 0.2. Khi test FAIL: đọc CODE trước, phân xử ai sai

Thứ tự bắt buộc khi một test đỏ:

1. **Đọc lại code sản phẩm** liên quan (không sửa gì ngay). Xác định:
   - **Hợp đồng/mong đợi**: User Story + Acceptance Criteria
     (`docs/user-stories/user-stories.md`), `AGENTS.md` (§5 store, §6 API, §7.3
     hook), kiểu `src/api/**/types.ts`, hành vi backend.
   - **Code thực tế đang làm gì?**
2. **Kết luận ai sai:**
   - **CODE sai** → bug. **Giữ nguyên test** làm bằng chứng + regression;
     (nếu trong phạm vi) **sửa CODE**. Ghi rõ file:line, input, thực vs mong đợi.
   - **TEST sai** → **sửa TEST** cho khớp hành vi đúng.
   - **Không rõ** → đối chiếu backend `../ViVuViet-backend` để chốt hợp đồng.
3. **Tuyệt đối không**: sửa code chỉ để test xanh; sửa test để hợp thức hoá hành
   vi sai.

> Câu chốt: *"Sửa code hay sửa test, phải quyết định bằng việc ĐỌC code, không
> phải bằng việc muốn test xanh."*

### 0.3. Khác

- Tên test + mô tả + comment: **tiếng Việt** (`AGENTS.md` §2).
- 1 test = 1 hành vi; tên test nói rõ *input → kết quả mong đợi*.
- Không phụ thuộc thứ tự chạy / mạng thật / giờ máy (pin clock+TZ — §5.6).
- Unit/integration phải **chạy offline** (mock HTTP bằng MSW).

---

## 1. Phân cấp kiểm thử & 6 hạng mục bắt buộc

| # | Hạng mục | Bản chất | Ở đâu |
|---|---|---|---|
| 1 | **Test plan** | Kế hoạch test cho 1 feature/màn: phạm vi, rủi ro, môi trường, tiêu chí vào/ra | `docs/testing/test-plan-<feature>.md` |
| 2 | **Test scenario** | Kịch bản mức cao, 1 dòng/kịch bản | Trong file test plan |
| 3 | **Functional test case** | Case chức năng: bước + kết quả mong đợi, truy vết AC | Test plan / `*.test.ts` |
| 4 | **UI test case** | Render, trạng thái, tương tác, responsive, a11y | `tests/e2e/*.spec.ts` (Playwright) + RTL |
| 5 | **Integration test case** | API ↔ interceptor ↔ store ↔ hook ↔ component | `src/**/*.test.ts(x)` + MSW |
| 6 | **Test data** | Fixture/factory + ma trận biên | `src/test/fixtures/`, `tests/fixtures/` |

Quan hệ: **Test plan** chứa **Test scenario**; mỗi scenario triển khai bằng
nhiều **Functional / UI / Integration test case**; tất cả dùng **Test data** chung.

---

## 2. Stack kiểm thử & cấu hình

### 2.1. Bộ công cụ chuẩn

Repo chưa có hạ tầng test (`package.json` chỉ có `dev/build/start/lint`).
Chuẩn áp dụng:

| Việc | Công cụ |
|---|---|
| Runner unit/integration | **Vitest** |
| Render component + hook | **@testing-library/react**, **@testing-library/user-event**, **@testing-library/jest-dom** |
| Môi trường DOM | **jsdom** |
| Mock HTTP (axios) | **MSW** (`msw/node`) |
| E2E/UI | **Playwright** (`@playwright/test`) + Playwright MCP |

```bash
npm i -D vitest @vitest/coverage-v8 jsdom \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  vite-tsconfig-paths msw @playwright/test
```

`package.json` scripts:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "playwright test",
  "typecheck": "tsc --noEmit"
}
```

### 2.2. `vitest.config.ts`

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["design/**", "node_modules/**", ".next/**", "tests/e2e/**"],
    coverage: { provider: "v8", reporter: ["text", "html"] },
  },
});
```

- `src/test/setup.ts`: `@testing-library/jest-dom`, MSW server, mock
  `next/navigation`, `matchMedia`, `ResizeObserver`/`IntersectionObserver` (dùng
  bởi `use-popover-position.ts`, `use-select.ts`, `use-reveal.ts`), pin
  `TZ=Asia/Ho_Chi_Minh` + `vi.setSystemTime`.
- Mock `next/navigation`, `next/image`, `next/font` — **không** import thật
  trong unit test. Đọc `node_modules/next/dist/docs/` cho hành vi Next 16.
- **Không** mock qua loa store/`queryClient`: test hành vi thật của hook.

### 2.3. `playwright.config.ts`

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  webServer: {
    command: "npm run dev -- -p 3200",
    url: "http://localhost:3200",
    reuseExistingServer: !process.env.CI,
  },
  use: { baseURL: "http://localhost:3200", trace: "on-first-retry" },
});
```

> Cả 3 FE mặc định cổng 3000 — khi test song song, admin dùng cổng riêng
> (**3200**) để không đụng khách (3100)/tài xế (3300).

---

## 3. Vị trí & đặt tên file test

- **Unit / integration**: cạnh source, hậu tố `*.test.ts` / `*.test.tsx`, trong
  `__tests__/` cùng cấp:
  - `src/utils/__tests__/table.test.ts`
  - `src/app/(admin)/xe/_utils/__tests__/seat-layout.test.ts`
  - `src/app/(admin)/chuyen/_hooks/__tests__/use-chuyen-form.test.ts`
  - `src/api/interceptor.test.ts`, `src/global-states/__tests__/*.test.ts`
- **E2E/UI**: `tests/e2e/<route>.spec.ts`.
- **Fixtures/factory**: `src/test/fixtures/*`, `tests/fixtures/*`.
- **Test plan**: `docs/testing/test-plan-<feature>.md`.

---

## 4. Tầng ↔ loại test ↔ ví dụ thật trong repo

| Tầng | File tiêu biểu | Loại test | Công cụ |
|---|---|---|---|
| Tiện ích thuần | `src/utils/table.ts`, `src/utils/route-label.ts`, `src/app/(admin)/xe/_utils/seat-layout.ts`, `chuyen/_utils/*`, `tai-xe/_utils/*`, `tuyen-duong/_utils/*`, `khach-hang/_utils/{map-customer,tach-email}.ts`, `doanh-thu/_utils/map-report.ts` | Functional + Boundary | Vitest |
| Store (Zustand) | `src/global-states/*-store.ts` (session, company, *-filters, doanh-thu) | Functional + Integration (SSR-safe) | Vitest |
| API client/interceptor | `src/api/client/*`, `src/api/method.ts`, `src/api/types.ts`, `src/api/interceptor.ts` | Integration | Vitest + MSW |
| Endpoint | `src/api/<domain>/api/*.ts` | Integration | Vitest + MSW |
| Hook react-query | `src/api/<domain>/tanstack/*` | Integration | Vitest + RTL `renderHook` |
| Hook màn (board/form) | `src/app/(admin)/*/_hooks/*` | Integration | Vitest + RTL |
| Component | `src/components/**`, `src/app/(admin)/*/_components/*` | UI | RTL + Playwright |
| Luồng end-to-end | route `src/app/(admin)/*/page.tsx`, `(auth)` | UI/E2E | Playwright |

> Mô hình `_hooks/` (§7.3 AGENTS): **test hook trước UI** — hook chứa toàn bộ
> state + nghiệp vụ, test ở đây cho tín hiệu cao nhất với chi phí thấp nhất.

---

## 5. Template từng hạng mục

### 5.1. Test plan

```md
# Test plan — <Màn/Feature>
## 1. Mục tiêu & phạm vi        (in/out-of-scope)
## 2. Tham chiếu                (User Story ID, AC, AGENTS §, endpoint)
## 3. Rủi ro & ưu tiên          (risk → mức → vì sao dễ vỡ)
## 4. Môi trường                (cổng 3200, API_BASE_URL, hãng/tài khoản test)
## 5. Chiến lược                (hook/unit %, integration, UI; cái gì KHÔNG test)
## 6. Test scenario             (§5.2)
## 7. Functional test case      (§5.3)
## 8. UI test case              (§5.4)
## 9. Integration test case     (§5.5)
## 10. Test data                (§5.6)
## 11. Entry/exit criteria
## 12. Lệch đã biết / rủi ro còn lại
```

**Entry**: feature merge, `npm run lint` + `npx tsc --noEmit` xanh, API/mock sẵn
sàng, có hãng + tài khoản admin test. **Exit**: 100% case P0/P1 pass; mọi case
fail đã ghi bug hoặc xác nhận "code đúng"; coverage tầng thuần ≥ mục tiêu.

### 5.2. Test scenario

| ID | Scenario | Actor | Ưu tiên | AC | Loại |
|---|---|---|---|---|---|
| SC-01 | Tạo chuyến mới cho tuyến hợp lệ | COMPANY_ADMIN | P0 | AC-C1 | Functional+UI |
| SC-02 | Phân công tài xế cho chuyến | COMPANY_ADMIN | P0 | AC-C2 | Integration |
| SC-03 | Hủy chuyến đang chạy | COMPANY_ADMIN | P1 | AC-C3 | Functional |
| SC-04 | Xem doanh thu theo kỳ, đối soát | COMPANY_ADMIN | P1 | AC-R1 | Integration+UI |

### 5.3. Functional test case

| ID | Bước | Dữ liệu | Kết quả mong đợi | Truy vết |
|---|---|---|---|---|
| TC-01 | `pageIndexes(3,1)` | 3 trang | `[1,2,3]` (≤6 không gap) | `utils/table.ts` |
| TC-02 | `validateSeatEditor({name:'',...})` | tên rỗng | `{ok:false, error:'Nhập tên sơ đồ ghế.', nameInvalid:true}` | `seat-layout.ts` |
| TC-03 | `seatLayoutFromResponse({seats:[],...})` | seats rỗng | trả sơ đồ gợi ý 5×3 (cột giữa là lối đi) | `seat-layout.ts` |

### 5.4. UI test case

| ID | Màn | Trạng thái cần phủ | Hành động | Kết quả mong đợi | A11y/Responsive |
|---|---|---|---|---|---|
| UI-01 | Đăng nhập `(auth)` | default/loading/lỗi | nhập sai mật khẩu, submit | hiển thị message lỗi, không vào admin | focus ô lỗi; 320px ok |
| UI-02 | `xe` — modal cấu hình ghế | default/đã cấu hình/lỗi | bật/tắt ô ghế, lưu | số ghế cập nhật, PUT gửi đúng payload | bàn phím thao tác được ô |
| UI-03 | `doanh-thu` | empty/loading/error | đổi kỳ lọc | bảng + biểu đồ + đối soát khớp kỳ | 1280/768/320 không tràn |

Mọi UI case phủ: default/empty/loading/error/rỗng dữ liệu; trạng thái tương tác
(disabled/focus/chọn); responsive 320/768/1280; a11y (role/label, `getByRole`).

### 5.5. Integration test case

| ID | Đường đi | Giả lập | Kết quả mong đợi |
|---|---|---|---|
| IT-01 | `loginAPI` → `/me` → điều hướng | MSW 200 | lưu token/`SELECTED_COMPANY`, vào được `(admin)` |
| IT-02 | gọi API admin khi 401, refresh OK | MSW 401→200 | tự gắn token mới, retry đúng 1 lần |
| IT-03 | refresh thất bại khi phiên chết | MSW 401+401 | xoá token, `clearSession()`, ném `ApiError(INVALID_TOKEN)` |
| IT-04 | `/me` lỗi sau khi login | MSW `/me` 500 | ghi nhận hành vi tên hiển thị (§6) |
| IT-05 | tài khoản có authority nhưng **không** hãng ACTIVE | MSW `/me/companies` rỗng | bị chặn khỏi khu admin |

### 5.6. Test data

- **Fixture**: `src/test/fixtures/` — ví dụ `companies.ts` (ACTIVE/INACTIVE),
  `drivers.ts`, `vehicles.ts` (đủ trạng thái), `routes.ts` (có tên DB lệch
  `originAreaName`/`destinationAreaName` để test `routeLabel`), `revenue.ts`.
- **Factory**: `makeTrip({ status:'IN_PROGRESS' })`, `makeVehicle({ seats: [] })`.
- **Ma trận biên** (bắt buộc mọi tham số):

| Loại | Giá trị thử |
|---|---|
| Chuỗi | `""`, `"   "`, unicode, rất dài, `<script>` |
| Số | `0`, `-1`, `NaN`, `Infinity`, max |
| Ngày/kỳ | hôm nay, hôm qua, tương lai, `"abc"`, rỗng, kỳ đảo ngược |
| Danh sách | `undefined`, `null`, `[]`, 1 phần tử, trùng lặp |
| Phiên/quyền | thiếu token, hết hạn, sai role, authority không kèm hãng ACTIVE |
| Phân trang | `pageCount=0/1/6/7`, `page` ở đầu/cuối/vượt dải |

- **Thời gian**: pin `TZ=Asia/Ho_Chi_Minh` + `vi.setSystemTime(...)` cho mọi test
  liên quan kỳ doanh thu / giữ chỗ / hạn token.

---

## 6. Danh mục điểm yếu cần khai thác (theo code thật)

> "Bản đồ bug" — viết test cố tình tấn công từng mục; đỏ thì đi §7.

**Tiện ích thuần**
- `src/utils/table.ts` — `pageIndexes`: `pageCount ≤ 6` liệt kê đủ (kể cả `0`,
  `1`); `> 6` chèn `"gap"` đúng chỗ; `page` ở đầu/cuối/vượt dải; có/không trùng
  trang; thứ tự tăng dần.
- `src/utils/route-label.ts` — `routeLabel`/`routeLabelWithStation`: nhãn **suy
  ra** từ điểm đi–đến, **không** dùng `route.name`; một tên rỗng chỉ còn 1 vế;
  cả hai rỗng → chuỗi rỗng; tiền tố `BX ` đúng.
- `src/app/(admin)/xe/_utils/seat-layout.ts` — `seatCodeFor` (hàng > 26 → ký tự
  ngoài `A-Z`?); `fillCells` fallback `SEAT_FILLED` vs `SEAT_EMPTY`; `clamp`
  rows/cols vào `SEAT_LIMITS`; `seatLayoutFromResponse` khi seats rỗng; `countSeats`
  bỏ ô trống; `toSeatPayload` trim tên; `validateSeatEditor`: tên rỗng, tên >
  `SEAT_LIMITS.nameMax`, 0 ghế, > `SEAT_LIMITS.seatsMax`, mã ghế sai
  `SEAT_CODE_PATTERN`.
- `chuyen/_utils/*`, `tai-xe/_utils/*`, `tuyen-duong/_utils/*`,
  `khach-hang/_utils/{map-customer,tach-email}.ts`, `doanh-thu/_utils/map-report.ts`
  — map/normalize: đầu vào thiếu trường, sai kiểu, số âm, ngày lệch.

**Store (`src/global-states/*`)**
- SSR-safety: tạo store **không** đọc `window`/`localStorage`.
- `session-store`: `hydrate` chỉ chạy trong `useEffect`; validate hồ sơ hỏng;
  `setUser` bỏ field khi `null` (xem cảnh báo `use-login-form`).
- `company-store` / `SELECTED_COMPANY`: chọn hãng, khôi phục khi reload.
- `*-filters-store` (chuyen/don-dat/tai-xe/tuyen-duong/xe/khach-hang): reset,
  giữ giá trị đúng, không rò rỉ giữa các màn.
- `doanh-thu-store`: kỳ lọc, không mutate payload gốc khi refetch.

**Lớp API**
- `src/api/interceptor.ts` — envelope `code:0` → unwrap `wsResponse`; khác `0`
  → `ApiError(code,message,status)`; body không `code` → raw. 401: guard `_retry`,
  chỉ refresh khi có refresh token, refresh fail → xoá token + `clearSession()`.
  **Kiểm tra đặc biệt**: interceptor **không** tự chuyển trang đăng nhập khi phiên
  chết (chỉ xoá store) — test ghi nhận hành vi, đối chiếu User Story.
- `src/api/client/base.ts` — `API_BASE_URL` đọc
  `NEXT_PUBLIC_API_BASE_URL`/`API_BASE_URL`, fallback `http://localhost:8080`.
- Endpoint: hậu tố `API`, `wrapRequest`, đúng `authApi`/`noAuthApi`, không đọc
  envelope thủ công.

**Hook nghiệp vụ**
- `src/hooks/use-session-refresh.ts` — tính `expiresAt`; khi `expiresIn` **null/
  không phải number** → **không** refresh vô hạn (đây là lỗi đã từng nghi vấn).
- `src/hooks/use-admin-access.ts` + `components/layout/session-gate.tsx` — phân
  quyền COMPANY_ADMIN; tài khoản có authority nhưng **không hãng ACTIVE** phải bị
  chặn gọn gàng (không rơi vào bẫy "không kiểm tra được quyền").
- `src/app/(auth)/_hooks/use-login-form.ts` — validate, loading, focus lỗi,
  điều hướng `/tong-quan`; hành vi tên hiển thị khi `/me` lỗi.
- `use-<route>-board.ts` / `use-<x>-form.ts` — lọc/sắp xếp/phân trang, validate
  form, mutation + invalidate + toast, join dữ liệu master (gọi song song, không N+1).

---

## 7. Quy trình khi test FAIL (bắt buộc theo §0.2)

```
Test đỏ
  │
  ├─(1) ĐỌC LẠI CODE liên quan (không sửa)
  ├─(2) Đối chiếu HỢP ĐỒNG: User Story/AC, AGENTS §5/§6/§7.3, types, backend ../ViVuViet-backend
  │
  ├─(3) CODE sai? ─ có ─▶ BUG
  │                        • Giữ test (bằng chứng + regression)
  │                        • Sửa CODE cho đúng hợp đồng (nếu trong phạm vi)
  │                        • Ghi: file:line, input, thực vs mong đợi
  │
  └─(3) TEST sai? ─ có ─▶ SỬA TEST khớp hành vi ĐÚNG
                           (không nới assertion để né)

CẤM: sửa code cho test xanh; sửa test hợp thức hoá hành vi sai; .skip() để né.
```

Sau khi chốt: chạy lại `npm run test`, `npm run lint`, `npx tsc --noEmit`.

---

## 8. Anti-patterns (tuyệt đối tránh)

| Anti-pattern | Vì sao sai |
|---|---|
| Chỉ happy path | CI xanh vô nghĩa, không phát hiện bug |
| Mock trả đúng thứ rồi assert lại mock | Test đang test mock, không test code |
| Assert theo state nội bộ / số lần gọi | Vỡ khi refactor dù hành vi đúng |
| `toBeTruthy()` cho mọi thứ | Không kiểm chứng giá trị |
| Nuốt lỗi bằng `try/catch` trong test | Che giấu fail |
| Phụ thuộc giờ máy / mạng thật / thứ tự chạy | Flaky |
| `.skip`/`.todo` case khó | Né bug |
| Test `design/admin/` (tài liệu tĩnh) | Sai phạm vi |

---

## 9. Lệnh chạy & Definition of Done

```bash
npm run test          # unit + integration
npm run test:e2e      # UI/E2E khi đổi UI
npm run lint
npx tsc --noEmit
```

**Definition of Done task test:**
- [ ] Có Test plan đủ 6 hạng mục §1 cho feature phạm vi.
- [ ] Mỗi tầng §4 có test tương ứng; `_utils`/`_hooks` có boundary + error.
- [ ] Đủ 6 nhóm case §0.1 (happy/error/boundary/xấu/quyền/đồng thời).
- [ ] Mọi test đỏ đã phân xử §7.
- [ ] Không `.skip` che bug; không nới assertion.
- [ ] `npm run test`, `npm run lint`, `npx tsc --noEmit` xanh.

---

## 10. Ánh xạ route/domain → suite test

| Route (`src/app/`) | Miền test | Suite đề xuất |
|---|---|---|
| `(auth)/` | Đăng nhập/đăng xuất, gate | `use-login-form.test.ts`, `api/auth/*`, e2e `dang-nhap.spec.ts` |
| `(admin)/tong-quan/` | Dashboard KPI, biểu đồ, sự cố | `_utils/map-dashboard.test.ts`, e2e `tong-quan.spec.ts` |
| `(admin)/chuyen/` | Chuyến, phân công, sự cố, lịch | `_utils/*.test.ts`, `_hooks/use-chuyen-*.test.ts`, e2e `chuyen.spec.ts` |
| `(admin)/don-dat/` | Đơn đặt, hủy, thống kê | `_utils/map-booking.test.ts`, e2e `don-dat.spec.ts` |
| `(admin)/tai-xe/` | Tài xế, trạng thái, cấp lại mật khẩu | `_utils/*.test.ts`, `_hooks/*`, e2e `tai-xe.spec.ts` |
| `(admin)/xe/` | Xe, cấu hình ghế, tài liệu | `_utils/seat-layout.test.ts` ★, e2e `xe.spec.ts` |
| `(admin)/tuyen-duong/` | Tuyến đường | `_utils/*.test.ts`, e2e `tuyen-duong.spec.ts` |
| `(admin)/khach-hang/` | Khách hàng | `_utils/{map-customer,tach-email}.test.ts`, e2e `khach-hang.spec.ts` |
| `(admin)/doanh-thu/` | Doanh thu, đối soát | `_utils/map-report.test.ts`, e2e `doanh-thu.spec.ts` |
| `src/utils/table.ts` | Phân trang | `utils/__tests__/table.test.ts` ★ |
| `src/utils/route-label.ts` | Nhãn tuyến | `utils/__tests__/route-label.test.ts` ★ |
| `src/api/**` | Envelope, 401, endpoints | `interceptor.test.ts`, `*/api/__tests__/*.test.ts` |
| `src/global-states/**` | Store | `__tests__/*-store.test.ts` |

★ = ưu tiên làm trước (logic thuần, nhiều biên, ít phụ thuộc).

---

## 11. Môi trường & tài khoản test

- **Backend**: `../ViVuViet-backend`, mặc định `http://localhost:8080` (qua
  `API_BASE_URL`; chỉ đọc ở `src/api/client/base.ts`).
- **FE admin**: dev cổng **3200** khi test song song.
- **Tài khoản test local** (chỉ DB/backend local của dự án cá nhân, KHÔNG phải
  production — `AGENTS.md` §8):
  - Email: `hello676913@gmail.com`
  - Mật khẩu: `9ASUtkN@ki34s85`
  - Không hardcode vào test — đọc từ `.env.test` (không commit bí mật).
- **Unit/integration**: MSW chặn HTTP, không cần backend.
- **E2E**: cần backend + seed (hãng, tuyến, xe, tài xế ACTIVE) chạy trước.
- **Dữ liệu nhạy cảm**: không log token/PII; dùng fixture giả.
