import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  LICH_DAY_FROM,
  LICH_DAY_TO,
  type ChuyenRecord,
} from "../../_data/chuyen";
import {
  buildBusyMap,
  busyCua,
  busyLabel,
  overlaps,
  pct,
  seatBarVariant,
  toFormState,
} from "../chuyen-form";

function trip(overrides: Partial<ChuyenRecord> = {}): ChuyenRecord {
  return {
    id: "t1",
    ma: "VC-1001",
    ngayISO: "2026-01-15",
    gio: "08:00",
    tuyenId: "route-1",
    tuyen: "Hà Nội → Vinh",
    taixeId: null,
    taixe: null,
    xeId: null,
    xeBienSo: null,
    xeLoai: null,
    soChoMo: 0,
    sucChua: 16,
    daDat: 0,
    giaVe: 250000,
    trangThai: "sap-toi",
    trangThaiBackend: "SCHEDULED",
    salesStatus: "OPEN",
    daKhoiHanh: false,
    lenh: null,
    thoiLuong: 90,
    huyLuc: null,
    lyDoHuy: null,
    moTaHuy: null,
    taoLuc: "01/01 · 09:00",
    ...overrides,
  };
}

describe("pct — vị trí % trên trục giờ của lịch", () => {
  it("mốc đầu = 0%, mốc cuối = 100%", () => {
    expect(pct(LICH_DAY_FROM)).toBe(0);
    expect(pct(LICH_DAY_TO)).toBe(100);
  });

  it("kẹp trong [0, 100] với giá trị ngoài khung", () => {
    expect(pct(LICH_DAY_FROM - 600)).toBe(0);
    expect(pct(LICH_DAY_TO + 600)).toBe(100);
  });

  it("giá trị không phải số trả NaN (Math.min/max giữ NaN)", () => {
    expect(Number.isNaN(pct(Number.NaN))).toBe(true);
    expect(Number.isNaN(pct(Number.POSITIVE_INFINITY))).toBe(false);
  });
});

describe("overlaps — hai khoảng giờ chồng nhau", () => {
  it("chồng thật khi giao nhau", () => {
    expect(overlaps([100, 200], 150, 250)).toBe(true);
    expect(overlaps([100, 200], 50, 150)).toBe(true);
  });

  it("chạm biên (kề nhau) KHÔNG tính là chồng", () => {
    expect(overlaps([100, 200], 200, 300)).toBe(false);
    expect(overlaps([100, 200], 0, 100)).toBe(false);
  });

  it("start/end null → không chồng", () => {
    expect(overlaps([100, 200], null, 300)).toBe(false);
    expect(overlaps([100, 200], 100, null)).toBe(false);
    expect(overlaps([100, 200], null, null)).toBe(false);
  });
});

describe("buildBusyMap / busyCua / busyLabel", () => {
  it("chỉ gom chuyến đúng ngày, bỏ chuyến đang sửa và chuyến thiếu key", () => {
    const trips = [
      trip({ id: "a", xeId: "x1", gio: "08:00", thoiLuong: 90 }),
      trip({ id: "b", xeId: "x1", gio: "10:00", thoiLuong: 60 }),
      trip({ id: "c", xeId: "x1", ngayISO: "2026-02-01" }),
      trip({ id: "d", xeId: null }),
    ];

    const map = buildBusyMap(trips, "2026-01-15", null, "xe");
    expect(map.get("x1")).toEqual([
      [480, 570],
      [600, 660],
    ]);

    const excluded = buildBusyMap(trips, "2026-01-15", "a", "xe");
    expect(excluded.get("x1")).toEqual([[600, 660]]);
  });

  it("thời lượng 0/NaN dùng mặc định 90 phút", () => {
    const map = buildBusyMap(
      [trip({ xeId: "x1", gio: "08:00", thoiLuong: 0 })],
      "2026-01-15",
      null,
      "xe",
    );
    expect(map.get("x1")).toEqual([[480, 570]]);
  });

  it("busyCua trả [] khi thiếu key hoặc key rỗng", () => {
    const map = buildBusyMap([trip({ xeId: "x1" })], "2026-01-15", null, "xe");
    expect(busyCua(map, "x9")).toEqual([]);
    expect(busyCua(map, "")).toEqual([]);
  });

  it("busyLabel mô tả khoảng bận hoặc rảnh", () => {
    expect(busyLabel([])).toBe("Rảnh cả ngày");
    expect(
      busyLabel([
        [480, 570],
        [600, 660],
      ]),
    ).toBe("Bận 08:00–09:30, 10:00–11:00");
  });
});

describe("toFormState — giá trị khởi tạo form", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T09:00:00+07:00"));
  });
  afterEach(() => vi.useRealTimers());

  it("mode edit lấy từ chuyến, thiếu xe/tài xế → chuỗi rỗng", () => {
    expect(
      toFormState({
        mode: "edit",
        trip: trip({ xeId: "x1", taixeId: null, gio: "07:30" }),
      }),
    ).toEqual({
      tuyen: "route-1",
      ngay: "2026-01-15",
      gio: "07:30",
      xe: "x1",
      taixe: "",
    });
  });

  it("mode create dùng prefill; thiếu ngày → hôm nay", () => {
    expect(
      toFormState({ mode: "create", prefill: { xe: "x2" } }),
    ).toEqual({
      tuyen: "",
      ngay: "2026-01-15",
      gio: "",
      xe: "x2",
      taixe: "",
    });
  });
});

describe("seatBarVariant — biến thể thanh lấp ghế", () => {
  it("chuyến đã hủy dùng biến thể muted", () => {
    expect(seatBarVariant(trip({ trangThai: "da-huy" }))).toBe(
      "seat-bar-fill--muted",
    );
  });

  it("đủ 100% → full, >= 70% → warn, dưới 70% → mặc định", () => {
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 10 }))).toBe(
      "seat-bar-fill--full",
    );
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 7 }))).toBe(
      "seat-bar-fill--warn",
    );
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 6 }))).toBe("");
  });

  it("sức chứa 0 không chia cho 0 (tyLe 0 → mặc định)", () => {
    expect(seatBarVariant(trip({ sucChua: 0, daDat: 5 }))).toBe("");
  });
});
