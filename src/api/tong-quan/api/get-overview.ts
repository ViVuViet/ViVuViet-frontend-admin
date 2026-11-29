import { authApi } from "../../method";

import type {
  DashboardDriverResponse,
  DashboardIncidentResponse,
  DashboardRangeQuery,
  DashboardRouteResponse,
  DashboardSummaryResponse,
  DashboardTodayTripResponse,
  DashboardTripPointResponse,
  IncidentType,
} from "./types";

export type BackendDashboardOverviewResponse = {
  summary: {
    totalTrips: number;
    draft: number;
    scheduled: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    confirmedTickets: number;
    confirmedTicketValue: number;
    actualCollected: number;
    previousTotalTrips: number;
    previousConfirmedTickets: number;
    previousConfirmedTicketValue: number;
    tripsChangePct: number | null;
    ticketsChangePct: number | null;
    ticketValueChangePct: number | null;
    currency: string;
    ticketValueNote: string;
  };
  tripPoints: DashboardTripPointResponse[];
  todayTrips: DashboardTodayTripResponse[];
  topDrivers: (Omit<DashboardDriverResponse, "terminatedTrips"> & {
    terminatedTrips?: number;
  })[];
  topRoutes: DashboardRouteResponse[];
  openIncidents: (Omit<DashboardIncidentResponse, "type"> & {
    type: IncidentType | "PASSENGER_NO_SHOW";
  })[];
};

export type DashboardOverviewQuery = DashboardRangeQuery & {
  topLimit?: number;
};

/* Gọi 1 API gộp trả về đủ 6 khối tổng quan dashboard. */
export function getDashboardOverviewAPI(
  companyId: string,
  query?: DashboardOverviewQuery
): Promise<BackendDashboardOverviewResponse> {
  return authApi.get<BackendDashboardOverviewResponse>(
    `/bus-companies/${companyId}/dashboard/overview`,
    {
      params: {
        from: query?.from,
        to: query?.to,
        topLimit: query?.topLimit ?? 5,
      },
    }
  );
}

export function mapDashboardSummary(
  overview: BackendDashboardOverviewResponse,
  query?: DashboardRangeQuery
): DashboardSummaryResponse {
  const s = overview.summary;
  return {
    from: query?.from ?? null,
    to: query?.to ?? null,
    totalTrips: s.totalTrips,
    scheduledTrips: s.scheduled,
    inProgressTrips: s.inProgress,
    completedTrips: s.completed,
    cancelledTrips: s.cancelled,
    draftTrips: s.draft,
    terminatedTrips: 0,
    confirmedTickets: s.confirmedTickets,
    confirmedTicketValue: s.confirmedTicketValue,
    previousFrom: null,
    previousTo: null,
    previousTotalTrips: s.previousTotalTrips,
    previousScheduledTrips: 0,
    previousInProgressTrips: 0,
    previousCompletedTrips: 0,
    previousCancelledTrips: 0,
    previousConfirmedTickets: s.previousConfirmedTickets,
    previousRevenue: s.previousConfirmedTicketValue,
    totalTripsChangePct: s.tripsChangePct,
    scheduledTripsChangePct: null,
    inProgressTripsChangePct: null,
    completedTripsChangePct: null,
    cancelledTripsChangePct: null,
    confirmedTicketsChangePct: s.ticketsChangePct,
    revenueChangePct: s.ticketValueChangePct,
    currency: s.currency ?? "VND",
    actualCollected: s.actualCollected > 0,
    ticketValueNote: s.ticketValueNote ?? "",
  };
}

export function mapDashboardDrivers(
  overview: BackendDashboardOverviewResponse
): DashboardDriverResponse[] {
  return (overview.topDrivers ?? []).map((d) => ({
    ...d,
    terminatedTrips: d.terminatedTrips ?? 0,
  }));
}

export function mapDashboardIncidents(
  overview: BackendDashboardOverviewResponse
): DashboardIncidentResponse[] {
  return (overview.openIncidents ?? []).map((i) => ({
    ...i,
    type: i.type === "PASSENGER_NO_SHOW" ? "PASSENGER" : i.type,
  }));
}
