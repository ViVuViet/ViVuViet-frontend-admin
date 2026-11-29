"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import {
  getDashboardOverviewAPI,
  type BackendDashboardOverviewResponse,
  type DashboardOverviewQuery,
} from "../api/get-overview";
import { ApiError } from "../../types";

export const dashboardOverviewQueryKey = (
  companyId: string,
  query?: DashboardOverviewQuery
) => ["dashboard-overview", companyId, query?.from ?? "", query?.to ?? ""] as const;

/* Hook lõi dùng chung 1 request /dashboard/overview cho toàn bộ 6 khối tổng quan. */
export function useDashboardOverview<TData = BackendDashboardOverviewResponse>(
  companyId: string,
  query?: DashboardOverviewQuery,
  options?: Omit<
    UseQueryOptions<BackendDashboardOverviewResponse, ApiError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery<BackendDashboardOverviewResponse, ApiError, TData>({
    queryKey: dashboardOverviewQueryKey(companyId, query),
    queryFn: () => getDashboardOverviewAPI(companyId, query),
    enabled: companyId.length > 0,
    staleTime: 30_000,
    ...options,
  });
}
