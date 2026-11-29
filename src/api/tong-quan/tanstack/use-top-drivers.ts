"use client";

import { mapDashboardDrivers } from "../api/get-overview";
import type {
  DashboardDriverResponse,
  DashboardRangeQuery,
} from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query top tài xế — tái sử dụng chung 1 request /dashboard/overview. */
export function useTopDrivers(
  companyId: string,
  query?: DashboardRangeQuery
) {
  return useDashboardOverview<DashboardDriverResponse[]>(companyId, query, {
    select: (data) => mapDashboardDrivers(data),
  });
}
