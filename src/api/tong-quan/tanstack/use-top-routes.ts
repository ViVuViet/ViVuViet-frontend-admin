"use client";

import type { DashboardRouteResponse, TopRoutesQuery } from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query top tuyến — tái sử dụng chung 1 request /dashboard/overview. */
export function useTopRoutes(companyId: string, query?: TopRoutesQuery) {
  return useDashboardOverview<DashboardRouteResponse[]>(
    companyId,
    { from: query?.from, to: query?.to, topLimit: query?.limit },
    {
      select: (data) =>
        query?.limit
          ? (data.topRoutes ?? []).slice(0, query.limit)
          : (data.topRoutes ?? []),
    }
  );
}
