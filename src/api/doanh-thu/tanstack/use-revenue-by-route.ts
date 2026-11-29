"use client";

import { mapRevenueByRoute } from "../api/get-revenue-overview";
import type { RevenueAnalyticsQuery, RevenueRouteResponse } from "../api/types";
import { useRevenueOverview } from "./use-revenue-overview";

/* Query thực thu theo tuyến — tái sử dụng chung 1 request /reports/revenue/overview. */
export function useRevenueByRoute(
  companyId: string,
  query?: RevenueAnalyticsQuery
) {
  return useRevenueOverview<RevenueRouteResponse[]>(companyId, query, {
    select: (data) => mapRevenueByRoute(data),
  });
}
