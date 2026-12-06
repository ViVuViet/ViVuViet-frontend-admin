import type { MeResponse } from "@/api/auth/api/get-me";

export function makeMe(overrides: Partial<MeResponse> = {}): MeResponse {
  return {
    id: "user-1",
    fullName: "Quản trị viên",
    phone: "0912345678",
    email: "admin@x.com",
    accountStatus: "ACTIVE",
    createdAt: "2026-01-01T00:00:00+07:00",
    authorities: ["COMPANY_ADMIN:company-1"],
    ...overrides,
  };
}
