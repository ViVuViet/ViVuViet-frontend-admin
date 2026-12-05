import type { CompanyDriverResponse } from "@/api/tai-xe/api/types";

export function makeDriver(
  overrides: Partial<CompanyDriverResponse> = {}
): CompanyDriverResponse {
  return {
    driverId: "driver-1",
    companyId: "company-1",
    profileId: "profile-1",
    fullName: "Nguyễn Văn Tài",
    phone: "0912345678",
    email: "tai@x.com",
    licenseNumber: "012345678901",
    licenseClass: "D1",
    licenseExpiresOn: "2027-06-30",
    status: "ACTIVE",
    statusNote: null,
    tripCount30Days: 12,
    createdAt: "2026-01-01T00:00:00+07:00",
    updatedAt: "2026-01-01T00:00:00+07:00",
    ...overrides,
  };
}