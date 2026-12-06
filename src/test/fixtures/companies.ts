import type { MyCompanyResponse } from "@/api/company/api/get-my-companies";

export function makeCompany(
  overrides: Partial<MyCompanyResponse> = {}
): MyCompanyResponse {
  return {
    companyId: "company-1",
    companyName: "Nhà xe Phương Nam",
    companySlug: "phuong-nam",
    hotline: "1900 0000",
    timezone: "Asia/Ho_Chi_Minh",
    companyStatus: "ACTIVE",
    membershipStatus: "ACTIVE",
    joinedAt: "2026-01-01T00:00:00+07:00",
    roles: ["COMPANY_ADMIN"],
    ...overrides,
  };
}
