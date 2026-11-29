"use client";

import type {
  DashboardLimitQuery,
  DashboardTodayTripResponse,
} from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query chuyến hôm nay — tái sử dụng chung 1 request /dashboard/overview. */
export function useTodayTrips(
  companyId: string,
  query?: DashboardLimitQuery
) {
  return useDashboardOverview<DashboardTodayTripResponse[]>(
    companyId,
    undefined,
    {
      select: (data) =>
        query?.limit
          ? (data.todayTrips ?? []).slice(0, query.limit)
          : (data.todayTrips ?? []),
    }
  );
}
