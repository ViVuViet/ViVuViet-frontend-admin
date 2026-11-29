"use client";

import { mapDashboardIncidents } from "../api/get-overview";
import type {
  DashboardIncidentResponse,
  DashboardLimitQuery,
} from "../api/types";
import { useDashboardOverview } from "./use-dashboard-overview";

/* Query sự cố đang mở — tái sử dụng chung 1 request /dashboard/overview. */
export function useOpenIncidents(
  companyId: string,
  query?: DashboardLimitQuery
) {
  return useDashboardOverview<DashboardIncidentResponse[]>(
    companyId,
    undefined,
    {
      select: (data) => {
        const list = mapDashboardIncidents(data);
        return query?.limit ? list.slice(0, query.limit) : list;
      },
    }
  );
}
