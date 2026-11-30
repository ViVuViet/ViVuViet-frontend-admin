import { authApi } from "../../method";
import type { PageResponse } from "../../types";

import type { TripPassengerBookingResponse } from "./types";

type CompanyBookingsWrapper = {
  page: PageResponse<
    Omit<TripPassengerBookingResponse, "passengers"> & {
      tickets?: TripPassengerBookingResponse["passengers"];
    }
  >;
};

/* Lấy danh sách đơn đặt của một chuyến qua GET /bus-companies/{companyId}/bookings?tripId=... */
export async function getTripBookingsAPI(
  companyId: string,
  tripId: string
): Promise<TripPassengerBookingResponse[]> {
  const res = await authApi.get<CompanyBookingsWrapper>(
    `/bus-companies/${companyId}/bookings`,
    { params: { tripId, page: 0, size: 100 } }
  );
  return (res.page?.content ?? []).map((item) => ({
    id: item.id,
    bookingCode: item.bookingCode,
    status: item.status,
    contactName: item.contactName,
    contactPhone: item.contactPhone,
    contactEmail: item.contactEmail,
    createdAt: item.createdAt,
    passengers: item.tickets ?? [],
  }));
}
