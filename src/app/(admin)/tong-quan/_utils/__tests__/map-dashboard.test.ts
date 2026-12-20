import { describe, expect, it, vi } from "vitest";

import type {
  DashboardIncidentResponse,
  DashboardRouteResponse,
  DashboardTodayTripResponse,
} from "@/api/tong-quan/api/types";
import { ApiError } from "@/api/types";
import { makeDashboardSummary } from "@/test/fixtures/revenue";
import {
  formatToday,
  formatVnd,
  mapOpenIncidents,
  mapSummaryToKpis,
  mapTodayTrips,
  mapTopDrivers,
  mapTopRoutes,
  mapTripPointsToChart,
  resolveMessage,
} from "../map-dashboard";

describe("mapSummaryToKpis", () => {
  it("map 6 thẻ KPI với giá trị và tỉ lệ", () => {
    const kpis = mapSummaryToKpis(makeDashboardSummary());

    expect(kpis).toHaveLength(6);
    expect(kpis[0]).toMatchObject({
      id: "total-trips",
      value: "20",
      trend: "good",
      trendText: "+11%",
      delta: "10 hoàn thành · Kỳ 2026-01-01 – 2026-01-15",
    });
    expect(kpis[1].delta).toBe("10% tổng chuyến");
    expect(kpis[5]).toMatchObject({
      id: "tickets",
      value: "50",
      delta: "12.500.000đ",
    });
  });

  it("chưa có kỳ trước → nhãn muted; kỳ rỗng → tỉ lệ —", () => {
    const kpis = mapSummaryToKpis(
      makeDashboardSummary({
        totalTrips: 0,
        scheduledTripsChangePct: null,
      }),
    );

    expect(kpis[0].delta).toBe("10 hoàn thành · Kỳ 2026-01-01 – 2026-01-15");
    expect(kpis[1].delta).toBe("—");
    expect(kpis[2]).toMatchObject({
      trend: "muted",
      trendText: "Chưa có kỳ trước",
    });
  });

  it("chỉ số xấu khi tăng (đã huỷ) bị đảo tông", () => {
    const kpis = mapSummaryToKpis(
      makeDashboardSummary({ cancelledTripsChangePct: 10 }),
    );
    const cancelled = kpis.find((kpi) => kpi.id === "cancelled");
    expect(cancelled).toMatchObject({ trend: "bad", trendText: "+10%" });
  });
});

describe("mapTripPointsToChart", () => {
  it("quy đổi doanh thu sang triệu đồng và đánh dấu điểm cuối là hôm nay", () => {
    const points = mapTripPointsToChart([
      { date: "2026-01-14", totalTrips: 3, revenue: 2_500_000, ticketCount: 10, byStatus: {} },
      { date: "2026-01-15", totalTrips: 4, revenue: 1_000_000, ticketCount: 12, byStatus: {} },
    ]);

    expect(points).toEqual([
      { label: "14/01", revenue: 2.5, trips: 3, today: false },
      { label: "15/01", revenue: 1, trips: 4, today: true },
    ]);
  });

  it("ngày lẻ giữ nguyên nhãn", () => {
    expect(
      mapTripPointsToChart([
        { date: "abc", totalTrips: 0, revenue: 0, ticketCount: 0, byStatus: {} },
      ])[0].label,
    ).toBe("abc");
  });
});

describe("mapTopDrivers / mapTopRoutes", () => {
  it("viết tắt 2 từ cuối của tên tài xế", () => {
    const rows = mapTopDrivers([
      {
        driverId: "d1",
        driverName: "Nguyễn Văn Tài",
        assignedTrips: 5,
        completedTrips: 4,
        inProgressTrips: 1,
        scheduledTrips: 0,
        cancelledTrips: 0,
        terminatedTrips: 0,
        revenue: 1_000_000,
        rating: 4.5,
      },
    ]);
    expect(rows[0]).toMatchObject({ initials: "VT", name: "Nguyễn Văn Tài" });
  });

  it("occupancyRate null giữ null, ngược lại dùng thẳng phần trăm backend (không nhân 100)", () => {
    const route = (overrides: Partial<DashboardRouteResponse>) =>
      ({
        routeId: "r1",
        routeCode: "HN-VINH",
        routeName: "Hà Nội - Vinh",
        tripCount: 5,
        passengerCount: 40,
        revenue: 10_000_000,
        seatCount: 80,
        occupancyRate: null,
        ...overrides,
      }) satisfies DashboardRouteResponse;

    expect(mapTopRoutes([route({ occupancyRate: null })])[0].occupancy).toBeNull();
    /* BUG-ADM-12: backend đã trả 75 (%), không được thành 7500. */
    expect(mapTopRoutes([route({ occupancyRate: 75 })])[0].occupancy).toBe(75);
    expect(mapTopRoutes([route({ occupancyRate: 42.4 })])[0].occupancy).toBe(42);
  });
});

describe("mapTodayTrips", () => {
  const base: DashboardTodayTripResponse = {
    tripId: "trip-1",
    tripCode: "VC-1001",
    routeName: "Hà Nội - Vinh (DB)",
    originAreaName: "Hà Nội",
    destinationAreaName: "Vinh",
    departureAt: "2026-01-15T08:05:00+07:00",
    actualDepartureAt: null,
    tripStatus: "SCHEDULED",
    vehicleId: "vehicle-1",
    vehiclePlate: "29B-12345",
    driverId: "driver-1",
    driverName: "Nguyễn Văn Tài",
    assignmentStatus: "ACCEPTED",
    lateMinutes: null,
  };

  it("map nhãn tuyến/bến, giờ và tài xế hợp lệ", () => {
    const [row] = mapTodayTrips([base]);
    expect(row).toMatchObject({
      routeName: "Hà Nội → Vinh",
      routeSub: "BX Hà Nội → BX Vinh",
      time: "08:05",
      driver: "Nguyễn Văn Tài",
      vehicle: "29B-12345",
      statusLabel: "Sắp tới",
      lateMinutes: 0,
    });
  });

  it("phân công bị từ chối/thay hoặc thiếu trạng thái → Chưa phân công", () => {
    expect(
      mapTodayTrips([{ ...base, assignmentStatus: "REJECTED" }])[0].driver,
    ).toBe("Chưa phân công");
    expect(
      mapTodayTrips([{ ...base, assignmentStatus: "REPLACED" }])[0].driver,
    ).toBe("Chưa phân công");
    expect(
      mapTodayTrips([{ ...base, assignmentStatus: null }])[0].driver,
    ).toBe("Chưa phân công");
  });

  it("thiếu biển số → —; giờ xấu → --:--", () => {
    const [row] = mapTodayTrips([
      { ...base, vehiclePlate: null, departureAt: "abc" },
    ]);
    expect(row.vehicle).toBe("—");
    expect(row.time).toBe("--:--");
  });
});

describe("mapOpenIncidents", () => {
  const incident = (
    overrides: Partial<DashboardIncidentResponse> = {},
  ): DashboardIncidentResponse => ({
    incidentId: "inc-1",
    incidentCode: "SC-1",
    tripId: "trip-1",
    tripCode: "VC-1001",
    type: "TRAFFIC",
    typeLabel: "Kẹt xe",
    description: "Kẹt xe 30 phút",
    driverId: "driver-1",
    driverName: "Nguyễn Văn Tài",
    reportedAt: "2026-01-15T08:00:00+07:00",
    ageMinutes: 30,
    status: "OPEN",
    ...overrides,
  });

  it("map nhãn tuổi sự cố theo phút/giờ/ngày", () => {
    expect(mapOpenIncidents([incident({ ageMinutes: 30 })])[0].ageLabel).toBe(
      "30 phút",
    );
    expect(mapOpenIncidents([incident({ ageMinutes: 90 })])[0].ageLabel).toBe(
      "1 giờ",
    );
    expect(
      mapOpenIncidents([incident({ ageMinutes: 60 * 24 * 2 })])[0].ageLabel,
    ).toBe("2 ngày");
  });

  it("tài xế thiếu hiển thị Không rõ; trạng thái map đúng", () => {
    const [row] = mapOpenIncidents([
      incident({ driverName: null, status: "IN_PROGRESS" }),
    ]);
    expect(row.driver).toBe("Không rõ");
    expect(row.statusLabel).toBe("Đang xử lý");
  });
});

describe("resolveMessage / formatVnd / formatToday", () => {
  it("ưu tiên message lỗi thật, kèm HTTP khi có", () => {
    expect(resolveMessage(new ApiError(1, "Lỗi", 500), "fallback")).toBe(
      "Lỗi (HTTP 500)",
    );
    expect(resolveMessage(new ApiError(1, "Lỗi"), "fallback")).toBe("Lỗi");
    expect(resolveMessage(null, "fallback")).toBe("fallback");
  });

  it("formatVnd dùng locale vi-VN", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(12_500_000)).toBe("12.500.000đ");
  });

  it("formatToday theo tiếng Việt với ngày pin", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
    expect(formatToday()).toMatch(/2026/);
    vi.useRealTimers();
  });
});