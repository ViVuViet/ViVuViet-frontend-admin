import { authApi } from "../../method";

import type { BackendBookingItem } from "./list-bookings";
import type { CompanyBookingResponse } from "./types";

type BackendCompanyBookingDetailResponse = {
  booking: BackendBookingItem;
  assignment: {
    vehicleId: string | null;
    plateNumber: string | null;
    vehicleModel: string | null;
    passengerCapacity: number | null;
    driverId: string | null;
    driverName: string | null;
    driverPhone: string | null;
    assignmentStatus: string | null;
  } | null;
  history: {
    eventType: string;
    title: string | null;
    occurredAt: string | null;
    description: string | null;
    state: "DONE" | "PENDING";
  }[];
};

/* Gọi API lấy chi tiết một đơn đặt vé thuộc hãng (gộp trip + tickets + assignment + history). */
export async function getBookingAPI(
  companyId: string,
  bookingId: string
): Promise<CompanyBookingResponse> {
  const raw = await authApi.get<BackendCompanyBookingDetailResponse>(
    `/bus-companies/${companyId}/bookings/${bookingId}`
  );
  const b = raw.booking;
  const tickets = b.tickets ?? [];
  const firstTicket = tickets[0];
  return {
    id: b.id,
    tripId: b.tripId,
    trip: {
      id: b.trip.id,
      tripCode: b.trip.tripCode,
      status: b.trip.status,
      departureAt: b.trip.departureAt,
      expectedArrivalAt: b.trip.expectedArrivalAt,
      companyId: b.trip.companyId,
      companyName: b.trip.companyName,
      companyHotline: "",
      timezone: "Asia/Ho_Chi_Minh",
      routeId: b.trip.routeId,
      routeCode: b.trip.routeCode,
      routeName: b.trip.routeName,
      originAreaId: b.trip.originAreaId,
      originAreaName: b.trip.originAreaName,
      destinationAreaId: b.trip.destinationAreaId,
      destinationAreaName: b.trip.destinationAreaName,
    },
    bookingCode: b.bookingCode,
    contactName: b.contactName,
    contactPhone: b.contactPhone,
    contactEmail: b.contactEmail ?? "",
    status: b.status,
    holdExpiresAt: b.holdExpiresAt,
    quotedTotalAmount: b.quotedTotalAmount,
    currency: b.currency ?? "VND",
    confirmedAt: b.confirmedAt,
    cancelledAt: b.cancelledAt,
    createdAt: b.createdAt,
    updatedAt: b.createdAt,
    tickets,
    companyId: b.trip.companyId,
    customerId: b.customerId,
    cancellationReason: b.cancellationReason,
    cancelledBy: b.cancelledBy,
    viewStatus: b.viewStatus,
    passengerTripStatus:
      b.status === "CONFIRMED" ? (firstTicket?.passengerTripStatus ?? null) : null,
    pickupAddress: firstTicket?.pickupAddress ?? "",
    dropoffAddress: firstTicket?.dropoffAddress ?? "",
    assignment:
      raw.assignment && raw.assignment.driverId && raw.assignment.vehicleId
        ? {
            driverId: raw.assignment.driverId,
            driverName: raw.assignment.driverName ?? "",
            driverPhone: raw.assignment.driverPhone ?? "",
            vehicleId: raw.assignment.vehicleId,
            plateNumber: raw.assignment.plateNumber ?? "",
            vehicleModel: raw.assignment.vehicleModel ?? "",
            passengerCapacity: raw.assignment.passengerCapacity ?? 0,
            status: (raw.assignment.assignmentStatus ?? "ASSIGNED") as CompanyBookingResponse["assignment"] extends infer A
              ? A extends { status: infer S }
                ? S
                : never
              : never,
          }
        : null,
    boardedAt: null,
    completedAt: null,
    history: raw.history ?? [],
    historyComplete: (raw.history ?? []).length > 0,
  };
}
