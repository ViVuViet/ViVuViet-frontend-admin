"use client";

import { useQuery } from "@tanstack/react-query";

import {
  listCompanyAdminsAPI,
  type CompanyAdminListResponse,
  type CompanyAdminStatus,
} from "../api/list-admins";
import { ApiError } from "../../types";

/* Query danh sách quản trị viên của hãng. */
export function useCompanyAdmins(
  companyId: string,
  params?: { q?: string; status?: CompanyAdminStatus; page?: number; size?: number }
) {
  return useQuery<CompanyAdminListResponse, ApiError>({
    queryKey: [
      "company-admins",
      companyId,
      params?.q ?? "",
      params?.status ?? "",
      params?.page ?? 0,
      params?.size ?? 50,
    ],
    queryFn: () => listCompanyAdminsAPI(companyId, params),
    enabled: companyId.length > 0,
    staleTime: 60_000,
  });
}
