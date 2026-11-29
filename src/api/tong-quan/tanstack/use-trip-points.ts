"use client";

import type {
  DashboardRangeQuery,
  DashboardTripPointResponse,
} from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query tổng hợp chuyến theo ngày — tái sử dụng chung 1 request /dashboard/overview. */
export function useTripPoints(
  companyId: string,
  query?: DashboardRangeQuery
) {
  return useDashboardOverview<DashboardTripPointResponse[]>(companyId, query, {
    select: (data) => data.tripPoints ?? [],
  });
}
