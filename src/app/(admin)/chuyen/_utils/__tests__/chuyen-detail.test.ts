import { describe, expect, it } from "vitest";

import type { ChuyenRecord, VeItem } from "../../_data/chuyen";
import {
  buildChuyenTimeline,
  lenhStepsFor,
  mapHistoryTimeline,
  seatBarVariant,
  ticketFlagBadges,
} from "../chuyen-detail";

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

function ve(overrides: Partial<VeItem> = {}): VeItem {
  return {
    id: "ticket-1",
    maVe: "TK-1",
    khach: "Trần Thị B",
    sdt: "0987654321",
    ghe: "A01",
    diemDon: "12 Lê Lợi",
    diemTra: "45 Quang Trung",
    tien: 250000,
    daDon: false,
    daThu: false,
    daHuy: false,
    ...overrides,
  };
}

describe("lenhStepsFor — 4 bước lệnh phân công", () => {
  it("không có lệnh → tất cả idle", () => {
    expect(lenhStepsFor(null, "sap-toi")).toEqual({
      nhan: "idle",
      "chuan-bi": "idle",
      "co-mat": "idle",
      chay: "idle",
    });
  });

  it("chưa nhận → bước nhận là current", () => {
    expect(lenhStepsFor("chua-nhan", "sap-toi")).toMatchObject({
      nhan: "current",
      "chuan-bi": "idle",
    });
  });

  it("đã nhận → bước chuẩn bị current", () => {
    expect(lenhStepsFor("da-nhan", "sap-toi")).toMatchObject({
      nhan: "done",
      "chuan-bi": "current",
    });
  });

  it("có mặt: chờ chạy / đang chạy / hoàn thành", () => {
    expect(lenhStepsFor("co-mat", "sap-toi")).toMatchObject({
      "co-mat": "current",
      chay: "idle",
    });
    expect(lenhStepsFor("co-mat", "dang-thuc-hien")).toMatchObject({
      "co-mat": "done",
      chay: "current",
    });
    expect(lenhStepsFor("co-mat", "hoan-thanh")).toMatchObject({
      "co-mat": "done",
      chay: "done",
    });
  });
});

describe("ticketFlagBadges / seatBarVariant", () => {
  it("vé chưa hủy hiển thị Đã đặt/Đã đón + trạng thái thu tiền", () => {
    expect(ticketFlagBadges(ve())).toEqual([
      { label: "Đã đặt", badgeClass: "badge--sky" },
      { label: "Chưa thu", badgeClass: "badge--slate" },
    ]);
    expect(ticketFlagBadges(ve({ daDon: true, daThu: true }))).toEqual([
      { label: "Đã đón", badgeClass: "badge--sky" },
      { label: "Đã thu", badgeClass: "badge--green" },
    ]);
  });

  it("vé đã hủy luôn hiển thị Đã hủy", () => {
    expect(ticketFlagBadges(ve({ daHuy: true, daDon: true }))[0]).toEqual({
      label: "Đã hủy",
      badgeClass: "badge--slate",
    });
  });

  it("thanh lấp ghế theo trạng thái và tỉ lệ", () => {
    expect(seatBarVariant("da-huy", 100)).toBe("seat-bar-fill--muted");
    expect(seatBarVariant("sap-toi", 100)).toBe("seat-bar-fill--full");
    expect(seatBarVariant("sap-toi", 70)).toBe("seat-bar-fill--warn");
    expect(seatBarVariant("sap-toi", 69)).toBe("");
  });
});

describe("buildChuyenTimeline", () => {
  it("có phân công thì thêm mốc phân công, kết thúc bằng mốc trạng thái", () => {
    const timeline = buildChuyenTimeline(trip(), {
      driverName: "Nguyễn Văn Tài",
      vehiclePlate: "29B-12345",
      hasAssignment: true,
      timeText: "08:00",
    });

    expect(timeline).toHaveLength(4);
    expect(timeline[1]).toMatchObject({
      title: "Đã phân công xe + tài xế",
      meta: "29B-12345 · Nguyễn Văn Tài",
      state: "done",
    });
    expect(timeline[3]).toMatchObject({ title: "Chờ khởi hành", state: "pending" });
  });

  it("chưa phân công thì mốc phân công ở trạng thái chờ", () => {
    const timeline = buildChuyenTimeline(trip(), {
      driverName: null,
      vehiclePlate: null,
      hasAssignment: false,
      timeText: "08:00",
    });
    expect(timeline[1]).toMatchObject({
      title: "Chưa phân công xe + tài xế",
      state: "pending",
    });
  });

  it("chuyến đã hủy ghép lý do/thời điểm hủy vào mốc cuối", () => {
    const timeline = buildChuyenTimeline(
      trip({
        trangThai: "da-huy",
        huyLuc: "12/01 · 10:00",
        lyDoHuy: "Thời tiết xấu",
      }),
      {
        driverName: null,
        vehiclePlate: null,
        hasAssignment: false,
        timeText: "",
      },
    );
    expect(timeline[3]).toMatchObject({
      title: "Đã hủy chuyến",
      state: "cancelled",
    });
    expect(timeline[3].meta).toContain("Hủy lúc 12/01 · 10:00");
    expect(timeline[3].meta).toContain("Thời tiết xấu");
  });
});

describe("mapHistoryTimeline", () => {
  it("mốc DONE dùng thời điểm thật + người thực hiện", () => {
    const timeline = mapHistoryTimeline([
      {
        eventType: "TRIP_STARTED",
        title: "Bắt đầu chuyến",
        occurredAt: "2026-01-15T08:00:00+07:00",
        expectedAt: null,
        actorId: "u1",
        actorName: "Quản trị viên",
        description: null,
        state: "DONE",
      },
    ]);
    expect(timeline[0]).toEqual({
      title: "Bắt đầu chuyến",
      meta: "15/01 · 08:00 · Quản trị viên",
      state: "done",
    });
  });

  it("mốc PENDING hiển thị Dự kiến expectedAt", () => {
    const timeline = mapHistoryTimeline([
      {
        eventType: "TRIP_START",
        title: null,
        occurredAt: null,
        expectedAt: "2026-01-15T08:00:00+07:00",
        actorId: null,
        actorName: null,
        description: null,
        state: "PENDING",
      },
    ]);
    expect(timeline[0]).toEqual({
      title: "TRIP_START",
      meta: "Dự kiến 15/01 · 08:00",
      state: "pending",
    });
  });

  it("mốc huỷ/hoàn thành có state đặc biệt", () => {
    expect(
      mapHistoryTimeline([
        {
          eventType: "TRIP_CANCELLED",
          title: "Hủy",
          occurredAt: null,
          expectedAt: null,
          actorId: null,
          actorName: null,
          description: "Lý do",
          state: "DONE",
        },
      ])[0].state,
    ).toBe("cancelled");

    expect(
      mapHistoryTimeline([
        {
          eventType: "TRIP_COMPLETED",
          title: "Xong",
          occurredAt: null,
          expectedAt: null,
          actorId: null,
          actorName: null,
          description: null,
          state: "DONE",
        },
      ])[0],
    ).toMatchObject({ meta: "—", state: "complete" });
  });
});