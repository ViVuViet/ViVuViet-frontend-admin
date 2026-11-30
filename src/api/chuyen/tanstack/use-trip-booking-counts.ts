"use client";

import { useMemo } from "react";

import type { TripPassengerBookingResponse } from "../api/types";
import { useTrips } from "./use-trips";

/* Vé đã hủy/hết hạn không còn chiếm ghế nên không tính vào số ghế đã đặt. */
const soVeConHieuLuc = (booking: TripPassengerBookingResponse) =>
  booking.passengers.filter(
    (ticket) => ticket.status !== "CANCELLED" && ticket.status !== "EXPIRED"
  ).length;

/* Số ghế đã đặt của chuyến = tổng vé còn hiệu lực trên mọi đặt vé. */
export function countBookedSeats(
  bookings: TripPassengerBookingResponse[]
): number {
  return bookings.reduce(
    (total, booking) => total + soVeConHieuLuc(booking),
    0
  );
}

/*
 * Đọc số ghế đã đặt trực tiếp từ seatSummary nhúng trong danh sách chuyến,
 * loại bỏ hoàn toàn N+1 request GET /trips/{tripId}/bookings.
 */
export function useTripBookingCounts(companyId: string, tripIds: string[]) {
  const { data: trips } = useTrips(companyId);

  return useMemo(() => {
    const allowed = new Set(tripIds);
    const byTripId: Record<string, number> = {};
    for (const trip of trips ?? []) {
      if (!allowed.has(trip.id)) continue;
      byTripId[trip.id] =
        trip.seatSummary?.occupiedSeats ??
        (trip.seatSummary
          ? trip.seatSummary.confirmedSeats + trip.seatSummary.heldSeats
          : 0);
    }
    return byTripId;
  }, [trips, tripIds]);
}
