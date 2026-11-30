import { authApi } from "../../method";

import type { TripResponse } from "./types";

/* Lấy danh sách chuyến sắp chạy (SCHEDULED) của hãng. */
export function listUpcomingTripsAPI(companyId: string): Promise<TripResponse[]> {
  return authApi.get<TripResponse[]>(`/bus-companies/${companyId}/trips`, {
    params: { status: "SCHEDULED" },
  });
}
