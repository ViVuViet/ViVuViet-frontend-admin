"use client";

import { mapRevenueReport } from "../api/get-revenue-overview";
import type { RevenueReportQuery, RevenueReportResponse } from "../api/types";
import { useRevenueOverview } from "./use-revenue-overview";

/* Query báo cáo doanh thu — tái sử dụng chung 1 request /reports/revenue/overview. */
export function useRevenueReport(
  companyId: string,
  query?: RevenueReportQuery
) {
  return useRevenueOverview<RevenueReportResponse>(companyId, query, {
    select: (data) => mapRevenueReport(data, query),
  });
}
