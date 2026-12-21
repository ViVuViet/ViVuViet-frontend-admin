import { describe, expect, it } from "vitest";

import type { BackendRevenueOverviewResponse } from "../get-revenue-overview";
import { mapRevenueReport } from "../get-revenue-overview";

function makeOverview(
  overrides: Partial<BackendRevenueOverviewResponse> = {}
): BackendRevenueOverviewResponse {
  return {
    report: {
      from: "2026-01-01",
      to: "2026-01-15",
      currency: "VND",
      totalRevenue: 10_000_000,
      totalTickets: 40,
      previousRevenue: 8_000_000,
      previousTickets: 32,
      revenueChangePct: 25,
      ticketsChangePct: -5,
      periods: [
        { date: "2026-01-01", revenue: 1_000_000, tickets: 4 },
        { date: "2026-01-15", revenue: 500_000, tickets: 2 },
      ],
      analytics: {
        collectedRevenue: 7_500_000,
        previousCollectedRevenue: 6_000_000,
        collectedRevenueChangePct: 25,
        bookedTickets: 40,
        collectedTickets: 30,
        collectionRate: 0.75,
        cancelledTickets: 1,
        cancelledCollectedRevenue: 200_000,
        cancelledCollectedTickets: 1,
        daily: [
          {
            date: "2026-01-01",
            expectedRevenue: 1_000_000,
            collectedRevenue: 750_000,
            bookedTickets: 4,
            collectedTickets: 3,
          },
        ],
      },
    },
    byRoute: [],
    reconciliation: {
      mismatchedTrips: 0,
      totals: {
        bookedTickets: 40,
        collectedTickets: 30,
        expectedRevenue: 10_000_000,
        collectedRevenue: 7_500_000,
        driverWages: 1_000_000,
        difference: 0,
      },
      trips: [],
    },
    ...overrides,
  };
}

describe("mapRevenueReport (overview)", () => {
  it("map field cancelled-collected mới và KPI dự kiến vẫn theo tổng vé", () => {
    const report = mapRevenueReport(makeOverview());

    expect(report.tickets).toBe(40);
    expect(report.ticketValue).toBe(10_000_000);
    expect(report.actualCollected).toBe(true);
    expect(report.analytics.collectedRevenue).toBe(7_500_000);
    expect(report.analytics.collectedTickets).toBe(30);
    expect(report.analytics.cancelledCollectedRevenue).toBe(200_000);
    expect(report.analytics.cancelledCollectedTickets).toBe(1);
    expect(report.analytics.days[0]).toEqual({
      date: "2026-01-01",
      collectedRevenue: 750_000,
    });
  });

  it("analytics thiếu field cancelled-collected → default 0, không crash", () => {
    const overview = makeOverview();
    delete (
      overview.report.analytics as Partial<
        BackendRevenueOverviewResponse["report"]["analytics"]
      >
    ).cancelledCollectedRevenue;
    delete (
      overview.report.analytics as Partial<
        BackendRevenueOverviewResponse["report"]["analytics"]
      >
    ).cancelledCollectedTickets;

    const report = mapRevenueReport(overview);

    expect(report.analytics.cancelledCollectedRevenue).toBe(0);
    expect(report.analytics.cancelledCollectedTickets).toBe(0);
    expect(report.analytics.collectedRevenue).toBe(7_500_000);
  });
});
