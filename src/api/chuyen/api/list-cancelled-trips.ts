import { authApi } from "../../method";

import type { TripResponse } from "./types";

/* Lấy danh sách chuyến đã hủy (CANCELLED) của hãng. */
export function listCancelledTripsAPI(
  companyId: string
): Promise<TripResponse[]> {
  return authApi.get<TripResponse[]>(`/bus-companies/${companyId}/trips`, {
    params: { status: "CANCELLED" },
  });
}
