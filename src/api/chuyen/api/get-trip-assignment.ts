import { getTripAPI } from "./get-trip";
import type { TripAssignmentResponse } from "./types";

/* Lấy phân công xe + tài xế từ chi tiết chuyến (không gọi endpoint /assignments cũ). */
export async function getTripAssignmentAPI(
  companyId: string,
  tripId: string
): Promise<TripAssignmentResponse> {
  const detail = await getTripAPI(companyId, tripId);
  return {
    tripId,
    vehicleId: detail.assignment?.vehicleId ?? null,
    driverId: detail.assignment?.driverId ?? null,
    driverName: detail.assignment?.driverName ?? null,
    driverPhone: detail.assignment?.driverPhone ?? null,
    assignedAt: detail.assignment?.assignedAt ?? null,
  };
}
