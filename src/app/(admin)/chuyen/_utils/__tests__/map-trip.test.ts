import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TripResponse } from "@/api/chuyen/api/types";
import { makeAssignment, makeTrip } from "@/test/fixtures/trips";
import { makeTicket } from "@/test/fixtures/tickets";
import { makeVehicle } from "@/test/fixtures/vehicles";
import type { ChuyenRecord } from "../../_data/chuyen";
import {
  applyTripAssignment,
  buildDepartureAt,
  buildExpectedArrivalAt,
  lenhSauPhanCong,
  lenhTuTrangThaiPhanCong,
  mapDetailPassengers,
  mapTrip,
} from "../map-trip";

describe("mapTrip", () => {
  it("map chuyến, dùng nhãn tuyến suy ra từ khu vực", () => {
    const record = mapTrip(makeTrip());

    expect(record).toMatchObject({
      id: "trip-1",
      ma: "VC-1001",
      ngayISO: "2026-01-15",
      gio: "08:00",
      tuyen: "Hà Nội → Vinh",
      giaVe: 250000,
      trangThai: "sap-toi",
      trangThaiBackend: "SCHEDULED",
      daKhoiHanh: false,
      thoiLuong: 360,
      taoLuc: "10/01 · 09:30",
      huyLuc: null,
    });
  });

  it("chuyến đã hủy có lý do/thời điểm hủy", () => {
    const record = mapTrip(
      makeTrip({
        status: "CANCELLED",
        cancelledAt: "2026-01-12T10:00:00+07:00",
        cancellationReason: "Thời tiết xấu",
        cancellationDescription: "Mưa lớn",
      }),
    );

    expect(record).toMatchObject({
      trangThai: "da-huy",
      huyLuc: "12/01 · 10:00",
      lyDoHuy: "Thời tiết xấu",
      moTaHuy: "Mưa lớn",
    });
  });

  it("map trạng thái backend sang nhãn vận hành", () => {
    const cases: Array<[Partial<TripResponse>, string]> = [
      [{ status: "DRAFT" }, "sap-toi"],
      [{ status: "IN_PROGRESS" }, "dang-thuc-hien"],
      [{ status: "COMPLETED" }, "hoan-thanh"],
      [{ status: "TERMINATED" }, "da-huy"],
    ];
    for (const [override, expected] of cases) {
      expect(mapTrip(makeTrip(override)).trangThai).toBe(expected);
    }
  });

  it("thời lượng không hợp lệ/âm → 0", () => {
    expect(mapTrip(makeTrip({ expectedArrivalAt: "abc" })).thoiLuong).toBe(0);
    expect(
      mapTrip(
        makeTrip({
          departureAt: "2026-01-15T10:00:00+07:00",
          expectedArrivalAt: "2026-01-15T08:00:00+07:00",
        }),
      ).thoiLuong,
    ).toBe(0);
  });

  it("map sự cố đang mở của chuyến", () => {
    const record = mapTrip(
      makeTrip({
        activeIncident: {
          id: "inc-1",
          incidentCode: "SC-1",
          tripId: "trip-1",
          tripCode: "VC-1001",
          type: "TRAFFIC",
          typeLabel: "Kẹt xe",
          description: "Kẹt xe",
          status: "IN_PROGRESS",
          reportedById: "u1",
          reportedByName: "A",
          openedAt: "2026-01-15T08:00:00+07:00",
          assignedToId: null,
          assignedToName: "Điều hành",
          plannedAction: "Đổi xe",
          handlingNote: null,
          startedAt: null,
          actualAction: null,
          resolutionNote: null,
          resolvedById: null,
          resolvedByName: null,
          resolvedAt: null,
        },
      }),
    );

    expect(record.suco).toMatchObject({
      moTa: "Kẹt xe",
      loai: "Kẹt xe",
      baoLuc: "08:00",
      trangThai: "dang-xu-ly",
      nguoiXuLy: "Điều hành",
      bienPhap: "Đổi xe",
    });
  });
});

describe("phân công xe/tài xế", () => {
  const base: ChuyenRecord = mapTrip(makeTrip());

  it("bỏ qua phân công thiếu tài xế hoặc đã bị từ chối/thay", () => {
    expect(
      applyTripAssignment(
        base,
        makeAssignment({ driverName: null }),
        makeVehicle(),
        "ACCEPTED",
      ),
    ).toBe(base);
    expect(
      applyTripAssignment(base, makeAssignment(), makeVehicle(), "REJECTED"),
    ).toBe(base);
    expect(
      applyTripAssignment(base, makeAssignment(), makeVehicle(), "REPLACED"),
    ).toBe(base);
  });

  it("ghép xe + tài xế và trạng thái lệnh", () => {
    const result = applyTripAssignment(
      base,
      makeAssignment(),
      makeVehicle(),
      "ACCEPTED",
    );
    expect(result).toMatchObject({
      taixeId: "driver-1",
      taixe: "Nguyễn Văn Tài",
      xeId: "vehicle-1",
      xeBienSo: "29B-12345",
      xeLoai: "Ford Transit · 16 chỗ",
      sucChua: 16,
      lenh: "da-nhan",
    });
  });

  it("thiếu dữ liệu xe vẫn gán tài xế, biển số null", () => {
    const result = applyTripAssignment(
      base,
      makeAssignment(),
      undefined,
      undefined,
    );
    expect(result.taixe).toBe("Nguyễn Văn Tài");
    expect(result.xeBienSo).toBeNull();
    expect(result.lenh).toBe("chua-nhan");
  });

  it("map trạng thái phân công sang lệnh", () => {
    expect(lenhTuTrangThaiPhanCong(null)).toBeNull();
    expect(lenhTuTrangThaiPhanCong("ASSIGNED")).toBe("chua-nhan");
    expect(lenhTuTrangThaiPhanCong("ARRIVED")).toBe("co-mat");
    expect(lenhTuTrangThaiPhanCong("REJECTED")).toBeNull();
  });
});

describe("buildDepartureAt / buildExpectedArrivalAt", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => vi.useRealTimers());

  it("ghép ngày + giờ thành ISO có offset địa phương", () => {
    expect(buildDepartureAt("2026-01-15", "08:00")).toBe(
      "2026-01-15T08:00:00+07:00",
    );
  });

  it("cộng thời lượng tuyến, không âm", () => {
    expect(
      buildExpectedArrivalAt("2026-01-15T08:00:00+07:00", 90),
    ).toBe("2026-01-15T09:30:00+07:00");
    expect(
      buildExpectedArrivalAt("2026-01-15T08:00:00+07:00", -10),
    ).toBe("2026-01-15T08:00:00+07:00");
  });
});

describe("mapDetailPassengers", () => {
  it("map vé, fallback SĐT/địa chỉ và cờ đón/thu/hủy", () => {
    const [row] = mapDetailPassengers([
      {
        ...makeTicket({
          passengerPhone: "",
          pickupAddress: "",
          dropoffAddress: "",
          paymentCollected: true,
          passengerTripStatus: "PICKED_UP",
        }),
        bookingId: "b1",
        bookingCode: "BK-1",
        bookingStatus: "CONFIRMED",
        contactName: "A",
        contactPhone: "0900000000",
      },
    ]);

    expect(row).toMatchObject({
      sdt: "0900000000",
      diemDon: "—",
      diemTra: "—",
      daDon: true,
      daThu: true,
      daHuy: false,
    });
  });

  it("vé hủy/hết hạn đánh dấu đã hủy", () => {
    for (const status of ["CANCELLED", "EXPIRED"] as const) {
      const [row] = mapDetailPassengers([
        {
          ...makeTicket({ status }),
          bookingId: "b1",
          bookingCode: "BK-1",
          bookingStatus: "CANCELLED",
          contactName: "A",
          contactPhone: "0900000000",
        },
      ]);
      expect(row.daHuy).toBe(true);
    }
  });
});

describe("lenhSauPhanCong — trạng thái lệnh sau khi lưu phân công (BUG-ADM-14)", () => {
  it("đổi tài xế → phân công mới ở 'chưa nhận' dù trạng thái cũ là đã nhận/có mặt", () => {
    expect(lenhSauPhanCong(true, true, "da-nhan")).toBe("chua-nhan");
    expect(lenhSauPhanCong(true, true, "co-mat")).toBe("chua-nhan");
  });

  it("giữ nguyên tài xế → giữ trạng thái hiện có", () => {
    expect(lenhSauPhanCong(false, true, "da-nhan")).toBe("da-nhan");
    expect(lenhSauPhanCong(false, true, "co-mat")).toBe("co-mat");
  });

  it("thiếu xe hoặc tài xế → không có lệnh", () => {
    expect(lenhSauPhanCong(true, false, "da-nhan")).toBeNull();
    expect(lenhSauPhanCong(false, false, null)).toBeNull();
  });
});