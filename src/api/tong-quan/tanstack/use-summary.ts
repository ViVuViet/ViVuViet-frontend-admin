"use client";

import { mapDashboardSummary } from "../api/get-overview";
import type { DashboardRangeQuery, DashboardSummaryResponse } from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query KPI tổng quan — tái sử dụng chung 1 request /dashboard/overview. */
export function useSummary(
  companyId: string,
  query?: DashboardRangeQuery
) {
  return useDashboardOverview<DashboardSummaryResponse>(companyId, query, {
    select: (data) => mapDashboardSummary(data, query),
  });
}
