"use client";

import { mapRevenueReconciliation } from "../api/get-revenue-overview";
import type { RevenueReconciliationQuery } from "../api/get-revenue-reconciliation";
import type { RevenueReconciliationResponse } from "../api/types";
import { useRevenueOverview } from "./use-revenue-overview";

/* Query đối soát thực thu — tái sử dụng chung 1 request /reports/revenue/overview. */
export function useRevenueReconciliation(
  companyId: string,
  query?: RevenueReconciliationQuery
) {
  return useRevenueOverview<RevenueReconciliationResponse>(companyId, query, {
    select: (data) => mapRevenueReconciliation(data, query?.limit),
  });
}
