import { authApi } from "../../method";

import type {
  RevenueReconciliationResponse,
  RevenueReportQuery,
  RevenueReportResponse,
  RevenueRouteResponse,
} from "./types";

export type BackendRevenueOverviewResponse = {
  report: {
    from: string;
    to: string;
    currency: string;
    totalRevenue: number;
    totalTickets: number;
    previousRevenue: number;
    previousTickets: number;
    revenueChangePct: number | null;
    ticketsChangePct: number | null;
    periods: { date: string; revenue: number; tickets: number }[];
    analytics: {
      collectedRevenue: number;
      previousCollectedRevenue: number;
      collectedRevenueChangePct: number | null;
      bookedTickets: number;
      collectedTickets: number;
      collectionRate: number | null;
      cancelledTickets: number;
      cancelledCollectedRevenue: number;
      cancelledCollectedTickets: number;
      daily: {
        date: string;
        expectedRevenue: number;
        collectedRevenue: number;
        bookedTickets: number;
        collectedTickets: number;
      }[];
    };
  };
  byRoute: {
    routeId: string;
    routeCode: string;
    routeName: string;
    collectedRevenue: number;
    expectedRevenue: number;
    collectedTickets: number;
  }[];
  reconciliation: {
    mismatchedTrips: number;
    totals: {
      bookedTickets: number;
      collectedTickets: number;
      expectedRevenue: number;
      collectedRevenue: number;
      driverWages: number;
      difference: number;
    };
    trips: {
      tripId: string;
      tripCode: string;
      routeId: string;
      routeName: string;
      departureAt: string;
      bookedTickets: number;
      collectedTickets: number;
      expectedRevenue: number;
      collectedRevenue: number;
      driverWage: number;
      difference: number;
    }[];
  };
};

/* Gọi 1 API gộp trả về đủ 3 khối: báo cáo + thực thu theo tuyến + đối soát. */
export function getRevenueOverviewAPI(
  companyId: string,
  query?: RevenueReportQuery
): Promise<BackendRevenueOverviewResponse> {
  return authApi.get<BackendRevenueOverviewResponse>(
    `/bus-companies/${companyId}/reports/revenue/overview`,
    {
      params: {
        from: query?.from,
        to: query?.to,
        status: query?.status,
        routeId: query?.routeId,
      },
    }
  );
}

export function mapRevenueByRoute(
  overview: BackendRevenueOverviewResponse
): RevenueRouteResponse[] {
  return (overview.byRoute ?? []).map((r) => ({
    routeId: r.routeId,
    routeName: r.routeName,
    collectedRevenue: r.collectedRevenue,
  }));
}

export function mapRevenueReconciliation(
  overview: BackendRevenueOverviewResponse,
  limit?: number
): RevenueReconciliationResponse {
  const rec = overview.reconciliation;
  const trips = limit ? (rec.trips ?? []).slice(0, limit) : (rec.trips ?? []);
  return {
    mismatchedTrips: rec.mismatchedTrips ?? 0,
    totals: {
      bookedTickets: rec.totals?.bookedTickets ?? 0,
      collectedTickets: rec.totals?.collectedTickets ?? 0,
      collectedRevenue: rec.totals?.collectedRevenue ?? 0,
      driverWages: rec.totals?.driverWages ?? 0,
    },
    trips,
  };
}

export function mapRevenueReport(
  overview: BackendRevenueOverviewResponse,
  query?: RevenueReportQuery
): RevenueReportResponse {
  const r = overview.report;
  const a = r.analytics;
  const routes = mapRevenueByRoute(overview);
  const reconciliation = mapRevenueReconciliation(overview);
  const driverWages = reconciliation.totals.driverWages ?? 0;

  return {
    from: r.from ?? query?.from ?? null,
    to: r.to ?? query?.to ?? null,
    status: query?.status ?? "CONFIRMED",
    tickets: r.totalTickets ?? 0,
    ticketValue: r.totalRevenue ?? 0,
    previousFrom: null,
    previousTo: null,
    previousRevenue: r.previousRevenue ?? 0,
    previousTickets: r.previousTickets ?? 0,
    revenueChangePct: r.revenueChangePct,
    ticketsChangePct: r.ticketsChangePct,
    currency: r.currency ?? "VND",
    actualCollected: (a?.collectedRevenue ?? 0) > 0,
    note: "",
    periods: (r.periods ?? []).map((p) => ({
      date: p.date,
      tickets: p.tickets,
      ticketValue: p.revenue,
    })),
    analytics: {
      collectedRevenue: a?.collectedRevenue ?? 0,
      previousCollectedRevenue: a?.previousCollectedRevenue ?? 0,
      collectedRevenueChangePct: a?.collectedRevenueChangePct ?? null,
      bookedTickets: a?.bookedTickets ?? 0,
      collectedTickets: a?.collectedTickets ?? 0,
      collectionRate: a?.collectionRate ?? null,
      cancelledTickets: a?.cancelledTickets ?? 0,
      cancelledCollectedRevenue: a?.cancelledCollectedRevenue ?? 0,
      cancelledCollectedTickets: a?.cancelledCollectedTickets ?? 0,
      noShowTickets: 0,
      completedTrips: reconciliation.trips.length,
      departedTrips: reconciliation.trips.length,
      driverWages,
      missingDriverWages: 0,
      estimatedProfit: (a?.collectedRevenue ?? 0) - driverWages,
      days: (a?.daily ?? []).map((d) => ({
        date: d.date,
        collectedRevenue: d.collectedRevenue,
      })),
      routes,
      reconciliation,
    },
  };
}
