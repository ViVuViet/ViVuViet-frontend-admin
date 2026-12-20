import { describe, expect, it } from "vitest";

import {
  getAdminAccessDenial,
  isCompanyAdmin,
  type MeResponse,
} from "@/api/auth/api/get-me";

function me(overrides: Partial<MeResponse> = {}): MeResponse {
  return {
    id: "u1",
    fullName: "Quản trị",
    phone: "0912345678",
    email: "admin@x.com",
    accountStatus: "ACTIVE",
    createdAt: "2026-01-01T00:00:00+07:00",
    authorities: ["COMPANY_ADMIN:company-1"],
    ...overrides,
  };
}

describe("getAdminAccessDenial — quyền vào khu quản trị", () => {
  it("ACTIVE + COMPANY_ADMIN → được phép", () => {
    expect(getAdminAccessDenial(me())).toBeNull();
  });

  it("tài khoản chưa ACTIVE bị chặn với lý do account-inactive", () => {
    for (const accountStatus of ["PENDING", "SUSPENDED", "CLOSED"] as const) {
      expect(getAdminAccessDenial(me({ accountStatus }))).toMatchObject({
        reason: "account-inactive",
      });
    }
  });

  it("không có authority quản trị hãng bị chặn với no-company-admin", () => {
    expect(
      getAdminAccessDenial(me({ authorities: ["DRIVER:company-1"] })),
    ).toMatchObject({ reason: "no-company-admin" });
    expect(getAdminAccessDenial(me({ authorities: [] }))).toMatchObject({
      reason: "no-company-admin",
    });
  });

  it("authority COMPANY_ADMIN thiếu dấu : không được tính", () => {
    expect(isCompanyAdmin(me({ authorities: ["COMPANY_ADMIN"] }))).toBe(false);
    expect(isCompanyAdmin(me({ authorities: ["COMPANY_ADMIN:"] }))).toBe(true);
  });

  it("ưu tiên báo account-inactive trước khi xét authority", () => {
    expect(
      getAdminAccessDenial(
        me({ accountStatus: "SUSPENDED", authorities: [] }),
      )?.reason,
    ).toBe("account-inactive");
  });
});