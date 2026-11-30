import { authApi } from "../../method";

import type { TripDetailResponse, TripResponse } from "./types";

type BackendTripDetailResponse = Omit<TripDetailResponse, keyof TripResponse> & {
  trip: TripResponse;
  assignment: TripDetailResponse["assignment"];
};

/* Gọi API lấy chi tiết một chuyến thuộc hãng (phẳng hóa khối trip vào response). */
export async function getTripAPI(
  companyId: string,
  tripId: string
): Promise<TripDetailResponse> {
  const raw = await authApi.get<BackendTripDetailResponse>(
    `/bus-companies/${companyId}/trips/${tripId}`
  );
  return {
    ...raw.trip,
    timezone: raw.timezone,
    currency: raw.currency,
    seats: raw.seats,
    assignment: raw.assignment,
    ticketCount: raw.ticketCount,
    activeTicketCount: raw.activeTicketCount,
    passengers: raw.passengers,
    history: raw.history,
    historyComplete: raw.historyComplete,
    actions: raw.actions,
  };
}
