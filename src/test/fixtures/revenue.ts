import type { RevenueReportResponse } from "@/api/doanh-thu/api/types";
import type { DashboardSummaryResponse } from "@/api/tong-quan/api/types";

export function makeRevenueReport(
  overrides: Partial<RevenueReportResponse> = {}
): RevenueReportResponse {
  return {
    from: "2026-01-01",
    to: "2026-01-15",
    status: "CONFIRMED",
    tickets: 40,
    ticketValue: 10_000_000,
    previousFrom: "2025-12-17",
    previousTo: "2025-12-31",
    previousRevenue: 8_000_000,
    previousTickets: 32,
    revenueChangePct: 25,
    ticketsChangePct: -5,
    currency: "VND",
    actualCollected: false,
    note: "Số liệu theo vé CONFIRMED.",
    periods: [
      { date: "2026-01-01", tickets: 4, ticketValue: 1_000_000 },
      { date: "2026-01-15", tickets: 2, ticketValue: 500_000 },
    ],
    analytics: {
      collectedRevenue: 0,
      previousCollectedRevenue: 0,
      collectedRevenueChangePct: null,
      bookedTickets: 40,
      collectedTickets: 0,
      collectionRate: 0,
      cancelledTickets: 1,
      cancelledCollectedRevenue: 0,
      cancelledCollectedTickets: 0,
      noShowTickets: 0,
      completedTrips: 5,
      departedTrips: 6,
      driverWages: null,
      missingDriverWages: 0,
      estimatedProfit: null,
      days: [],
      routes: [],
      reconciliation: {
        trips: [],
        mismatchedTrips: 0,
        totals: {
          bookedTickets: 0,
          collectedTickets: 0,
          collectedRevenue: 0,
          driverWages: null,
        },
      },
    },
    ...overrides,
  };
}

export function makeDashboardSummary(
  overrides: Partial<DashboardSummaryResponse> = {}
): DashboardSummaryResponse {
  return {
    from: "2026-01-01",
    to: "2026-01-15",
    totalTrips: 20,
    scheduledTrips: 5,
    inProgressTrips: 2,
    completedTrips: 10,
    cancelledTrips: 3,
    draftTrips: 0,
    terminatedTrips: 0,
    confirmedTickets: 50,
    confirmedTicketValue: 12_500_000,
    previousFrom: "2025-12-17",
    previousTo: "2025-12-31",
    previousTotalTrips: 18,
    previousScheduledTrips: 4,
    previousInProgressTrips: 1,
    previousCompletedTrips: 10,
    previousCancelledTrips: 3,
    previousConfirmedTickets: 45,
    previousRevenue: 11_000_000,
    totalTripsChangePct: 11.1,
    scheduledTripsChangePct: null,
    inProgressTripsChangePct: 100,
    completedTripsChangePct: 0,
    cancelledTripsChangePct: -12.5,
    confirmedTicketsChangePct: 11.1,
    revenueChangePct: 13.6,
    currency: "VND",
    actualCollected: false,
    ticketValueNote: "Theo vé CONFIRMED.",
    ...overrides,
  };
}