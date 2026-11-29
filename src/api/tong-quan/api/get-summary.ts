import { getDashboardOverviewAPI, mapDashboardSummary } from "./get-overview";
import type { DashboardRangeQuery, DashboardSummaryResponse } from "./types";

/* Lấy KPI tổng quan từ API gộp /dashboard/overview. */
export async function getSummaryAPI(
  companyId: string,
  query?: DashboardRangeQuery
): Promise<DashboardSummaryResponse> {
  const overview = await getDashboardOverviewAPI(companyId, query);
  return mapDashboardSummary(overview, query);
}
