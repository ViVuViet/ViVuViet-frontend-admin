import { describe, expect, it } from "vitest";

import type { ChuyenRecord } from "../../_data/chuyen";
import { LICH_DAY_FROM, LICH_DAY_TO } from "../../_data/chuyen";
import {
  buildBusyMap,
  busyCua,
  busyLabel,
  overlaps,
  pct,
  seatBarVariant,
  toFormState,
} from "../chuyen-form";
import {
  buildLichWindow,
  buildLaneViews,
  buildLanes,
  gioTuViTriTrack,
  metaLan,
  prefillTheoLan,
  tripsTheoLan,
  tuyenNgan,
  viTriKhoi,
} from "../chuyen-lich";

function trip(overrides: Partial<ChuyenRecord> = {}): ChuyenRecord {
  return {
    id: "trip-1",
    ma: "VC-1001",
    ngayISO: "2026-01-15",
    gio: "08:00",
    tuyenId: "route-1",
    tuyen: "Hà Nội → Vinh",
    taixeId: "driver-1",
    taixe: "Nguyễn Văn Tài",
    xeId: "vehicle-1",
    xeBienSo: "29B-12345",
    xeLoai: "Ford Transit · 16 chỗ",
    soChoMo: 0,
    sucChua: 16,
    daDat: 8,
    giaVe: 250000,
    trangThai: "sap-toi",
    trangThaiBackend: "SCHEDULED",
    salesStatus: "OPEN",
    daKhoiHanh: false,
    lenh: "da-nhan",
    thoiLuong: 90,
    huyLuc: null,
    lyDoHuy: null,
    moTaHuy: null,
    suco: null,
    taoLuc: "10/01 · 09:30",
    ...overrides,
  };
}

describe("tuyenNgan / pct / overlaps", () => {
  it("viết tắt hai đầu tuyến khi đúng định dạng mũi tên", () => {
    expect(tuyenNgan("Hà Nội → Vinh")).toBe("HN → V");
    expect(tuyenNgan("Hà Nội - Vinh")).toBe("Hà Nội - Vinh");
  });

  it("pct kẹp trong 0–100 theo khung ngày", () => {
    expect(pct(LICH_DAY_FROM)).toBe(0);
    expect(pct(LICH_DAY_TO)).toBe(100);
    expect(pct((LICH_DAY_FROM + LICH_DAY_TO) / 2)).toBe(50);
    expect(pct(0)).toBe(0);
  });

  it("overlaps chỉ đúng khi hai khoảng giao nhau", () => {
    expect(overlaps([480, 570], 540, 600)).toBe(true);
    expect(overlaps([480, 570], 570, 600)).toBe(false);
    expect(overlaps([480, 570], null, 600)).toBe(false);
    expect(overlaps([480, 570], 400, null)).toBe(false);
  });
});

describe("buildBusyMap / busyLabel", () => {
  it("gom khoảng bận theo xe hoặc tài xế trong cùng ngày, bỏ chuyến đang sửa", () => {
    const trips = [
      trip(),
      trip({ id: "trip-2", gio: "10:00", thoiLuong: 60 }),
      trip({ id: "trip-3", ngayISO: "2026-01-16" }),
      trip({ id: "trip-4", gio: "12:00", thoiLuong: 0 }),
    ];

    const byVehicle = buildBusyMap(trips, "2026-01-15", "trip-2", "xe");
    expect(byVehicle.get("vehicle-1")).toEqual([
      [480, 570],
      [720, 810],
    ]);

    const byDriver = buildBusyMap(trips, "2026-01-15", null, "tx");
    expect(byDriver.get("driver-1")).toHaveLength(3);
  });

  it("busyCua/busyLabel an toàn với key rỗng và danh sách rỗng", () => {
    const map = buildBusyMap([trip()], "2026-01-15", null, "xe");
    expect(busyCua(map, "vehicle-1")).toEqual([[480, 570]]);
    expect(busyCua(map, "")).toEqual([]);
    expect(busyLabel([])).toBe("Rảnh cả ngày");
    expect(busyLabel([[480, 570]])).toBe("Bận 08:00–09:30");
  });
});

describe("buildLichWindow", () => {
  it("mặc định 05:00–23:00", () => {
    const window = buildLichWindow([trip()]);
    expect(window.from).toBe(LICH_DAY_FROM);
    expect(window.to).toBe(LICH_DAY_TO);
    expect(window.hours[0]).toBe("05:00");
    expect(window.hours[window.hours.length - 1]).toBe("22:00");
  });

  it("nới sớm hơn theo nhịp 60 phút khi có chuyến trước 05:00", () => {
    const window = buildLichWindow([trip({ gio: "04:30" })]);
    expect(window.from).toBe(240);
    expect(window.to).toBe(LICH_DAY_TO);
    expect(window.hours[0]).toBe("04:00");
  });
});

describe("làn lịch / vị trí khối", () => {
  it("buildLanes thêm làn sentinel chưa phân công/gán xe", () => {
    const lanes = buildLanes(
      "xe",
      [{ value: "v1", label: "X1", plateNumber: "29B-1", model: "Ford", capacity: 16 }],
      [],
    );
    expect(lanes.map((lane) => lane.id)).toEqual(["v1", "chua-gan-xe"]);

    const driverLanes = buildLanes(
      "taixe",
      [],
      [{ value: "d1", label: "Tài", name: "Tài", licenseClass: "D1" }],
    );
    expect(driverLanes.map((lane) => lane.id)).toEqual([
      "d1",
      "chua-phan-cong",
    ]);
  });

  it("lọc chuyến theo làn và tính meta rảnh/chạy", () => {
    const lane = { id: "vehicle-1", name: "29B-12345", meta: "16 chỗ" };
    const list = tripsTheoLan([trip()], lane, "xe");
    expect(list).toHaveLength(1);
    expect(metaLan(lane, list)).toBe("16 chỗ · Chạy 08:00–09:30");
    expect(metaLan(lane, [])).toBe("16 chỗ · Rảnh cả ngày");
  });

  it("viTriKhoi tính % và kẹp trong khung", () => {
    const window = { from: 300, to: 1380, hours: [] };
    const normal = viTriKhoi("08:00", 90, window);
    expect(normal.left).toBeCloseTo((480 - 300) / 1080 * 100);
    expect(normal.width).toBeCloseTo(90 / 1080 * 100);

    expect(viTriKhoi("04:00", 90, window).left).toBe(0);
    expect(viTriKhoi("23:00", 90, window).left).toBe(100);
    expect(viTriKhoi("23:00", 90, window).width).toBe(0);
  });

  it("gioTuViTriTrack làm tròn 30 phút và kẹp khung", () => {
    const window = { from: 300, to: 1380, hours: [] };
    expect(gioTuViTriTrack(540, 0, 1080, window)).toBe("14:00");
    expect(gioTuViTriTrack(-1000, 0, 1080, window)).toBe("05:00");
    expect(gioTuViTriTrack(5000, 0, 1080, window)).toBe("22:30");
    expect(gioTuViTriTrack(100, 0, 0, window)).toBeNull();
  });

  it("prefillTheoLan điền đúng ngày + tài nguyên", () => {
    expect(
      prefillTheoLan({ id: "v1", name: "X", meta: "" }, "xe", "2026-01-15"),
    ).toEqual({ ngayISO: "2026-01-15", xe: "v1" });
    expect(
      prefillTheoLan(
        { id: "chua-gan-xe", name: "Chưa gán xe", meta: "", none: true },
        "xe",
        "2026-01-15",
      ),
    ).toEqual({ ngayISO: "2026-01-15" });
  });

  it("buildLaneViews map đủ meta và khối chuyến", () => {
    const views = buildLaneViews(
      "xe",
      [{ value: "vehicle-1", label: "29B", plateNumber: "29B-12345", model: "Ford", capacity: 16 }],
      [],
      [trip()],
      buildLichWindow([trip()]),
    );
    expect(views[0].trips[0]).toMatchObject({
      id: "trip-1",
      ma: "VC-1001",
      tuyenNgan: "HN → V",
      title: "VC-1001 · Hà Nội → Vinh · 08:00",
    });
    expect(views[1].id).toBe("chua-gan-xe");
    expect(views[1].trips).toEqual([]);
  });
});

describe("toFormState / seatBarVariant", () => {
  it("tạo mới dùng prefill, sửa lấy từ chuyến", () => {
    expect(
      toFormState({
        mode: "create",
        prefill: { ngayISO: "2026-02-01", gio: "09:00", xe: "v1" },
      }),
    ).toEqual({
      tuyen: "",
      ngay: "2026-02-01",
      gio: "09:00",
      xe: "v1",
      taixe: "",
    });

    expect(toFormState({ mode: "edit", trip: trip() })).toEqual({
      tuyen: "route-1",
      ngay: "2026-01-15",
      gio: "08:00",
      xe: "vehicle-1",
      taixe: "driver-1",
    });
  });

  it("biến thể thanh lấp ghế theo trạng thái/tỉ lệ", () => {
    expect(seatBarVariant(trip({ trangThai: "da-huy" }))).toBe(
      "seat-bar-fill--muted",
    );
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 10 }))).toBe(
      "seat-bar-fill--full",
    );
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 7 }))).toBe(
      "seat-bar-fill--warn",
    );
    expect(seatBarVariant(trip({ sucChua: 10, daDat: 1 }))).toBe("");
    expect(seatBarVariant(trip({ sucChua: 0 }))).toBe("");
  });
});