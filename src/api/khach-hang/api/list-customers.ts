import { authApi } from "../../method";

import type { CompanyCustomerResponse, ListCustomersQuery } from "./types";

type BackendCustomerSummary = {
  customerId: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  bookingCount: number;
  lastBookingAt: string | null;
};

/* Gọi API lấy danh sách khách đã đặt vé tại hãng (map customerId -> id). */
export async function listCustomersAPI(
  companyId: string,
  query?: ListCustomersQuery
): Promise<CompanyCustomerResponse[]> {
  const rows = await authApi.get<BackendCustomerSummary[]>(
    `/bus-companies/${companyId}/customers`,
    {
      params: {
        q: query?.q,
      },
    }
  );
  return (rows ?? []).map((c) => ({
    id: c.customerId,
    fullName: c.fullName,
    email: c.email ?? "",
    phone: c.phone ?? "",
    accountStatus: "ACTIVE",
    bookingCount: c.bookingCount ?? 0,
    lastBookingAt: c.lastBookingAt,
  }));
}
