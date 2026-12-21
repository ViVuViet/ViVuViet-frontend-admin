import { describe, expect, it } from "vitest";

import type { RevenueAnalyticsResponse } from "@/api/doanh-thu/api/types";
import { makeRevenueReport } from "@/test/fixtures/revenue";
import { changeVsPrevious, mapRevenueReport } from "../map-report";

describe("changeVsPrevious", () => {
  it("trả null khi chưa có kỳ trước hoặc dữ liệu không hợp lệ", () => {
    expect(changeVsPrevious(null)).toBeNull();
    expect(changeVsPrevious(undefined)).toBeNull();
    expect(changeVsPrevious(Number.NaN)).toBeNull();
  });

  it("gắn dấu và tông màu theo chiều thay đổi", () => {
    expect(changeVsPrevious(0)).toEqual({
      text: "+0% so với kỳ trước",
      tone: "up",
    });
    expect(changeVsPrevious(25.4)).toEqual({
      text: "+25% so với kỳ trước",
      tone: "up",
    });
    expect(changeVsPrevious(-10)).toEqual({
      text: "-10% so với kỳ trước",
      tone: "down",
    });
  });
});

describe("mapRevenueReport", () => {
  it("map kỳ, nhãn khoảng và điểm biểu đồ", () => {
    const report = mapRevenueReport(makeRevenueReport());

    expect(report.from).toBe("2026-01-01");
    expect(report.to).toBe("2026-01-15");
    expect(report.rangeLabel).toBe("01–15/01/2026");
    expect(report.previousRangeLabel).toBe("17–31/12/2025");
    expect(report.days).toEqual([
      { date: "2026-01-01", label: "01/01", vnd: 1_000_000 },
      { date: "2026-01-15", label: "15/01", vnd: 500_000 },
    ]);
    expect(report.revenueChange).toEqual({
      text: "+25% so với kỳ trước",
      tone: "up",
    });
    expect(report.ticketsChange).toEqual({
      text: "-5% so với kỳ trước",
      tone: "down",
    });
  });

  it("kỳ khác tháng hiển thị đủ ngày/tháng/năm", () => {
    const report = mapRevenueReport(
      makeRevenueReport({
        from: "2025-12-20",
        to: "2026-01-05",
        previousFrom: "2025-12-01",
        previousTo: "2025-12-19",
      }),
    );
    expect(report.rangeLabel).toBe("20/12/2025–05/01/2026");
    expect(report.previousRangeLabel).toBe("01–19/12/2025");
  });

  it("thiếu kỳ/previousFrom thiếu một đầu → nhãn an toàn", () => {
    const report = mapRevenueReport(
      makeRevenueReport({
        from: null,
        to: null,
        previousFrom: "2025-12-01",
        previousTo: null,
      }),
    );
    expect(report.from).toBe("");
    expect(report.to).toBe("");
    expect(report.rangeLabel).toBe("toàn bộ kỳ");
    expect(report.previousRangeLabel).toBeNull();
  });

  it("ngày lẻ không đúng định dạng vẫn không crash", () => {
    const report = mapRevenueReport(
      makeRevenueReport({
        periods: [
          { date: "abc", tickets: 0, ticketValue: 0 },
          { date: "2026-01", tickets: 0, ticketValue: 0 },
        ],
      }),
    );
    expect(report.days.map((day) => day.label)).toEqual(["abc", "2026-01"]);
  });

  it("map các field thực thu (collected/cancelled-collected) từ analytics", () => {
    const base = makeRevenueReport();
    const report = mapRevenueReport(
      makeRevenueReport({
        analytics: {
          ...base.analytics,
          collectedRevenue: 7_500_000,
          collectedTickets: 30,
          cancelledCollectedRevenue: 200_000,
          cancelledCollectedTickets: 1,
        },
      }),
    );

    expect(report.collectedRevenue).toBe(7_500_000);
    expect(report.collectedTickets).toBe(30);
    expect(report.cancelledCollectedRevenue).toBe(200_000);
    expect(report.cancelledCollectedTickets).toBe(1);
    expect(report.tickets).toBe(40);
    expect(report.ticketValue).toBe(10_000_000);
  });

  it("thiếu field thực thu trong analytics → 0, giữ nguyên KPI dự kiến", () => {
    const base = makeRevenueReport();
    const report = mapRevenueReport(
      makeRevenueReport({
        analytics: {
          ...base.analytics,
          collectedRevenue: undefined,
          collectedTickets: undefined,
          cancelledCollectedRevenue: undefined,
          cancelledCollectedTickets: undefined,
        } as unknown as RevenueAnalyticsResponse,
      }),
    );

    expect(report.collectedRevenue).toBe(0);
    expect(report.collectedTickets).toBe(0);
    expect(report.cancelledCollectedRevenue).toBe(0);
    expect(report.cancelledCollectedTickets).toBe(0);
    expect(report.tickets).toBe(40);
    expect(report.ticketValue).toBe(10_000_000);
  });
});