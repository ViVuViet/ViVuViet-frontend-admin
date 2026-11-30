import { getCompanyBookingsOverviewAPI, mapStatistics } from "./list-bookings";
import type { CompanyBookingStatisticsResponse } from "./types";

/* Lấy thống kê đơn hôm nay từ API gộp GET /bus-companies/{companyId}/bookings. */
export async function getBookingStatisticsAPI(
  companyId: string
): Promise<CompanyBookingStatisticsResponse> {
  const res = await getCompanyBookingsOverviewAPI(companyId, { page: 0, size: 1 });
  return mapStatistics(res.statistics);
}
