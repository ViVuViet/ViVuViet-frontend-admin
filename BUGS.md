# Bug report — Vi Vu Việt Admin (nmcnpm-admin)

Chạy `npm run test`: **395/395 case pass** (56 file), trong đó **4 case `it.fails`**
khoá các bug bên dưới (test viết theo hợp đồng đúng nên đang đỏ; sửa code xong thì
đổi `it.fails` → `it`).

Quy trình theo `TESTS-AGENTS.MD` §0.2: đọc code → kết luận **code sai** → giữ
test làm bằng chứng + regression, không sửa code trong task test.

---

## BUG-ADM-01 — `validateXeForm` chấp nhận sức chứa không nguyên (1.5 chỗ)

- **Mức**: Trung bình (dữ liệu không hợp lệ gửi lên backend).
- **Vị trí**: `src/app/(admin)/xe/_utils/xe-form.ts:54,78`
  (`const soCho = Number(state.soCho); ... if (!soCho || soCho < 1 || soCho > 50)`).
- **Mô tả**: `Number("1.5") = 1.5` thoả `>= 1 && <= 50` nên được coi hợp lệ và
  trả `values.soCho = 1.5`; field sức chứa phải là số nguyên chỗ.
- **Input**: `validateXeForm({ bienSo:"A", loaiXe:"B", soCho:"1.5" }, [])`.
- **Thực tế**: `values = { ..., soCho: 1.5 }`, `invalid.soCho = false`.
- **Mong đợi**: `invalid.soCho = true`, `values = null`.
- **Test**: `src/app/(admin)/xe/_utils/__tests__/xe-form.test.ts` →
  `it.fails("BUG-ADM-01 ...")`.
- **Hướng sửa gợi ý**: thêm `!Number.isInteger(soCho)` vào điều kiện.

---

## BUG-ADM-02 — `validateTuyenDuongForm` chấp nhận km/thời lượng/giá không phải số

- **Mức**: Cao (gửi `NaN` lên backend, hỏng dữ liệu tuyến).
- **Vị trí**: `src/app/(admin)/tuyen-duong/_utils/tuyen-duong-form.ts:73-75,108,112,116`.
- **Mô tả**: `Number(state.km)` với `"abc"` → `NaN`. Điều kiện
  `if (!state.km || km <= 0)` không bắt được vì `state.km` là chuỗi khác rỗng và
  `NaN <= 0` là `false`. Tương tự `min` và `price` (`NaN < 0` là `false`).
- **Input**: `validateTuyenDuongForm({ ..., km:"abc" }, [])` (và `min:"abc"`,
  `price:"abc"`).
- **Thực tế**: `invalid.km/min/price = false`; `values` chứa `NaN`.
- **Mong đợi**: từ chối với thông báo tương ứng.
- **Test**: `src/app/(admin)/tuyen-duong/_utils/__tests__/tuyen-duong-form.test.ts`
  → `it.fails("BUG-ADM-02 ...")`.
- **Hướng sửa gợi ý**: kiểm tra `Number.isFinite(km/min/price)` trước khi so sánh
  (dùng `!Number.isFinite(x) || x <= 0`).

---

## Ghi nhận thêm (rủi ro thấp, chưa coi là bug)

- `seatLayoutFromResponse` clamp `rows/cols` nhưng vẫn giữ `cells` ngoài giới hạn
  khi API trả toạ độ vượt `SEAT_LIMITS` ⇒ `countSeats()` (đếm theo cells) có thể
  lệch `toSeatPayload()` (duyệt theo rows×cols). Backend được kỳ vọng đã giới hạn.
- `changeVsPrevious(Infinity)` → `"+Infinity%"` (chỉ chặn `NaN`).
- `SESSION_EXPIRED_MESSAGE` trong `src/api/interceptor.ts` là tiếng Anh
  (`please logout and try again`) giữa UI tiếng Việt — nên thống nhất ngôn ngữ.
- `EMPTY_CHUYEN_FILTERS` là object dùng chung cho `reset()`; code hiện clone khi
  `setFilter` nên an toàn, nhưng nếu consumer mutate thẳng `state.filters` sẽ rò rỉ.

---

> Cập nhật sau lượt test bổ sung: **56 file / 395 case pass**, gồm **4 case `it.fails`**
> (BUG-ADM-01 → BUG-ADM-04). Mọi quy trình dưới đây theo `TESTS-AGENTS.MD` §0.2
> (đọc code → kết luận code sai → giữ test làm bằng chứng, không sửa code trong task test).

## BUG-ADM-03 — `computePageCount(total, 0)` trả `Infinity` (chia cho 0)

- **Mức**: Thấp (chỉ xảy ra khi caller truyền kích thước trang = 0).
- **Vị trí**: `src/app/(admin)/tai-xe/_utils/tai-xe-list.ts:5-10`
  (`return Math.max(1, Math.ceil(totalElements / size));`).
- **Mô tả**: `size` là tham số có thể truyền (mặc định `TAI_XE_PAGE_SIZE = 8`). Khi `size = 0`,
  `Math.ceil(totalElements / 0)` = `Infinity` và `Math.max(1, Infinity)` vẫn là `Infinity`.
  Số trang vô cực sẽ đẩy sang `pageIndexes` gây hỏng thanh phân trang.
- **Input**: `computePageCount(10, 0)`.
- **Thực tế**: `Infinity`.
- **Mong đợi**: `1` (coi `size <= 0` là không hợp lệ, dùng mặc định) hoặc ném lỗi rõ ràng.
- **Test**: `src/app/(admin)/tai-xe/_utils/__tests__/tai-xe-list.test.ts` →
  `it.fails("BUG-ADM-03 ...")`.
- **Hướng sửa gợi ý**: `const safeSize = size > 0 ? size : TAI_XE_PAGE_SIZE;` rồi chia theo
  `safeSize`.

---

## BUG-ADM-04 — `useSessionRefresh` gọi refresh lặp vô hạn khi TTL access token ≤ 60 giây

- **Mức**: Trung bình (spam `/auth/refresh` liên tục, tốn tài nguyên khi token TTL ngắn).
- **Vị trí**: `src/hooks/use-session-refresh.ts:61-82`
  (`const needsRefresh = expiresAt === null || expiresAt - Date.now() <= REFRESH_LEAD_MS;`
  → `setTimeout(..., needsRefresh ? 0 : ...)`).
- **Mô tả**: Khi token còn hạn nhưng ≤ `REFRESH_LEAD_MS` (60s), `needsRefresh = true` nên hook
  hẹn `setTimeout(..., 0)` refresh NGAY. Refresh xong, `applyTokens` cập nhật `expiresAt`
  → effect (phụ thuộc `expiresAt`) chạy lại → lại thấy `needsRefresh = true` → lại refresh ngay.
  Backend trả TTL ≤ 60s (vd. 10s) khiến hook refresh không ngừng.
- **Input**: `expiresAt = Date.now() + 10_000`; server trả `expiresIn: 10` mỗi lần.
- **Thực tế**: ~45 lần gọi `/auth/refresh` chỉ trong 150ms (đo bằng test).
- **Mong đợi**: refresh đúng 1 lần rồi chờ tới hạn mới refresh (không spin vô hạn).
- **Test**: `src/hooks/__tests__/use-session-refresh-loop.test.tsx` →
  `it.fails("BUG-ADM-04 ...")` (kèm 1 case `it` chứng minh khi server trả TTL dài thì chỉ
  refresh 1 lần).
- **Hướng sửa gợi ý**: khi refresh do `needsRefresh`, đặt `delay = Math.max(sàn, expiresAt -
  Date.now() - REFRESH_LEAD_MS)` thay vì `0`, hoặc dùng cờ "đã refresh cho mốc `expiresAt` này".

---

## Ghi nhận thêm (bổ sung — rủi ro thấp, chưa coi là bug)

- `src/utils/table.ts` — `pageIndexes(NaN, page)` trả `[]`; `pageIndexes(Infinity, page)` chèn
  `Infinity` vào dãy. Chỉ xảy ra khi caller truyền `pageCount` không hợp lệ.
- `src/utils/route-label.ts` — `.filter(Boolean)` chỉ loại chuỗi RỖNG, KHÔNG trim; tên điểm đi
  toàn khoảng trắng vẫn được ghép vào nhãn.
- `src/app/(admin)/chuyen/_data/chuyen.ts` — `gioSangPhut("")`/`gioSangPhut("abc")` trả `NaN`;
  `phutSangGio(NaN)` trả `"NaN:NaN"`, nên `busyLabel` với giờ hỏng cho ra `"Bận NaN:NaN–NaN:NaN"`.
- `src/app/(admin)/chuyen/_utils/chuyen-form.ts` — `pct(NaN)` trả `NaN` (không kẹp về 0).
- `src/app/(admin)/xe/_utils/map-vehicle.ts` — `STATUS_TO_TRANG_THAI[vehicle.status]` trả
  `undefined` nếu backend lọt trạng thái ngoài `ACTIVE|MAINTENANCE|RETIRED`
  (kiểu TS đã chặn, nhưng dữ liệu runtime có thể lệch).
- `src/api/interceptor.ts` — khi phiên chết, interceptor chỉ xoá store (không tự điều hướng);
  việc chuyển về trang đăng nhập do `SessionGate`/`useSessionRefresh` đảm nhiệm.
