"use client";

import { useMemo } from "react";

import type { TripAssignmentResponse } from "../api/types";
import { useTrips } from "./use-trips";

/*
 * Đọc phân công xe + tài xế trực tiếp từ danh sách chuyến (đã nhúng assignment từ BE),
 * loại bỏ hoàn toàn N+1 request GET /trips/{tripId}/assignments.
 */
export function useTripAssignments(companyId: string, tripIds: string[]) {
  const { data: trips } = useTrips(companyId);

  return useMemo(() => {
    const allowed = new Set(tripIds);
    const byTripId: Record<string, TripAssignmentResponse> = {};
    for (const trip of trips ?? []) {
      if (!allowed.has(trip.id) || !trip.assignment) continue;
      byTripId[trip.id] = {
        tripId: trip.id,
        vehicleId: trip.assignment.vehicleId ?? null,
        driverId: trip.assignment.driverId ?? null,
        driverName: trip.assignment.driverName ?? null,
        driverPhone: trip.assignment.driverPhone ?? null,
        assignedAt: trip.assignment.assignedAt ?? null,
      };
    }
    return byTripId;
  }, [trips, tripIds]);
}
