import { authApi } from "../../method";

import type { TripResponse } from "./types";

/* Lấy danh sách chuyến đang chạy (IN_PROGRESS) của hãng. */
export function listInProgressTripsAPI(
  companyId: string
): Promise<TripResponse[]> {
  return authApi.get<TripResponse[]>(`/bus-companies/${companyId}/trips`, {
    params: { status: "IN_PROGRESS" },
  });
}
