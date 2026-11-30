import type { PageResponse } from "../../types";

import { getDriverDetailAPI, mapRecentTrips } from "./get-driver";
import type { CompanyDriverTripResponse } from "./types";

/* Lấy danh sách chuyến gần đây của tài xế từ API gộp GET /bus-companies/{companyId}/drivers/{driverId}. */
export async function listDriverTripsAPI(
  companyId: string,
  driverId: string,
  page = 0,
  size = 5
): Promise<PageResponse<CompanyDriverTripResponse>> {
  const detail = await getDriverDetailAPI(companyId, driverId);
  const all = mapRecentTrips(detail.recentTrips);
  const start = page * size;
  const slice = all.slice(start, start + size);
  const totalPages = Math.max(1, Math.ceil(all.length / size));
  return {
    content: slice,
    page,
    size,
    totalElements: all.length,
    totalPages,
    first: page === 0,
    last: page >= totalPages - 1,
  };
}
