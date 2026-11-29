import { authApi } from "../../method";

import type {
  CompanyCustomerBookingResponse,
  CompanyCustomerDetailResponse,
} from "./types";

type BackendCustomerDetail = {
  customer: {
    customerId: string;
    fullName: string;
    phone: string | null;
    email: string | null;
    bookingCount: number;
    lastBookingAt: string | null;
  };
  bookings: CompanyCustomerBookingResponse[];
};

/* Gọi API lấy chi tiết khách hàng và lịch sử booking tại hãng (phẳng hóa khối customer). */
export async function getCustomerAPI(
  companyId: string,
  customerId: string
): Promise<CompanyCustomerDetailResponse> {
  const raw = await authApi.get<BackendCustomerDetail>(
    `/bus-companies/${companyId}/customers/${customerId}`
  );
  const c = raw.customer;
  return {
    id: c.customerId,
    fullName: c.fullName,
    email: c.email ?? "",
    phone: c.phone ?? "",
    accountStatus: "ACTIVE",
    phoneVerifiedAt: null,
    createdAt: c.lastBookingAt ?? "",
    updatedAt: c.lastBookingAt ?? "",
    bookings: raw.bookings ?? [],
  };
}
