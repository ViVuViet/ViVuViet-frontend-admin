import { authApi } from "../../method";

import type { TripResponse } from "./types";

/* Lấy danh sách chuyến đã hoàn thành (COMPLETED) của hãng. */
export function listCompletedTripsAPI(
  companyId: string
): Promise<TripResponse[]> {
  return authApi.get<TripResponse[]>(`/bus-companies/${companyId}/trips`, {
    params: { status: "COMPLETED" },
  });
}
