import type { TicketResponse } from "@/api/booking/types";

export function makeTicket(overrides: Partial<TicketResponse> = {}): TicketResponse {
  return {
    id: "ticket-1",
    ticketCode: "TK-1",
    passengerName: "Trần Thị B",
    passengerPhone: "0987654321",
    pickupAddress: "12 Lê Lợi, Hà Nội",
    dropoffAddress: "45 Quang Trung, Vinh",
    seatId: "seat-1",
    seatCode: "A01",
    fareAmount: 250000,
    paymentCollected: true,
    collectedAmount: 250000,
    collectedAt: "2026-01-15T08:30:00+07:00",
    collectedBy: "driver-1",
    status: "CONFIRMED",
    passengerTripStatus: "DROPPED_OFF",
    createdAt: "2026-01-10T08:00:00+07:00",
    ...overrides,
  };
}