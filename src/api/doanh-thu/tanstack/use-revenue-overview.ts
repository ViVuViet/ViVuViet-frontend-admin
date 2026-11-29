"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import {
  getRevenueOverviewAPI,
  type BackendRevenueOverviewResponse,
} from "../api/get-revenue-overview";
import type { RevenueReportQuery } from "../api/types";
import { ApiError } from "../../types";

/* Hook lõi dùng chung 1 request /reports/revenue/overview cho toàn bộ màn Doanh thu. */
export function useRevenueOverview<TData = BackendRevenueOverviewResponse>(
  companyId: string,
  query?: RevenueReportQuery,
  options?: Omit<
    UseQueryOptions<BackendRevenueOverviewResponse, ApiError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery<BackendRevenueOverviewResponse, ApiError, TData>({
    queryKey: [
      "company-revenue-overview",
      companyId,
      query?.from ?? "",
      query?.to ?? "",
      query?.status ?? "CONFIRMED",
      query?.routeId ?? "",
    ],
    queryFn: () => getRevenueOverviewAPI(companyId, query),
    enabled: companyId.length > 0,
    staleTime: 30_000,
    ...options,
  });
}
