import { getCompanyBookingsOverviewAPI, mapStatusCounts } from "./list-bookings";
import type {
  CompanyBookingStatusCountsResponse,
  ListBookingsQuery,
} from "./types";

/* Lấy số lượng đơn theo 7 tab từ API gộp GET /bus-companies/{companyId}/bookings. */
export async function getBookingStatusCountsAPI(
  companyId: string,
  query?: Omit<ListBookingsQuery, "viewStatus" | "page" | "size">
): Promise<CompanyBookingStatusCountsResponse> {
  const res = await getCompanyBookingsOverviewAPI(companyId, {
    ...query,
    page: 0,
    size: 1,
  });
  return mapStatusCounts(res.statusCounts);
}
