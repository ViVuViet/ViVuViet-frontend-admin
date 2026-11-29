import { authApi } from "../../method";
import type { PageResponse } from "../../types";

export type CompanyAdminStatus = "ACTIVE" | "SUSPENDED";

export type CompanyAdminResponse = {
  adminId: string;
  membershipId: string;
  companyId: string;
  companyName: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  status: CompanyAdminStatus;
  passwordResetAt: string | null;
  createdAt: string;
};

export type CompanyAdminListResponse = {
  page: PageResponse<CompanyAdminResponse>;
  summary: {
    total: number;
    active: number;
    suspended: number;
  };
};

/* Lấy danh sách quản trị viên của hãng (dùng cho quản trị & dropdown phân công xử lý sự cố). */
export function listCompanyAdminsAPI(
  companyId: string,
  params?: { q?: string; status?: CompanyAdminStatus; page?: number; size?: number }
): Promise<CompanyAdminListResponse> {
  return authApi.get<CompanyAdminListResponse>(
    `/bus-companies/${companyId}/admins`,
    { params }
  );
}
