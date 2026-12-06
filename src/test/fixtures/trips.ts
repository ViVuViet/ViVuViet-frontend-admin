import type {
  TripAssignmentResponse,
  TripResponse,
} from "@/api/chuyen/api/types";

export function makeTrip(overrides: Partial<TripResponse> = {}): TripResponse {
  return {
    id: "trip-1",
    companyId: "company-1",
    companyName: "Nhà xe Phương Nam",
    routeId: "route-1",
    routeCode: "HN-VINH",
    routeName: "Hà Nội - Vinh (DB)",
    originAreaId: "area-hn",
    originAreaName: "Hà Nội",
    destinationAreaId: "area-vinh",
    destinationAreaName: "Vinh",
    tripCode: "VC-1001",
    departureAt: "2026-01-15T08:00:00+07:00",
    expectedArrivalAt: "2026-01-15T14:00:00+07:00",
    actualDepartureAt: null,
    actualArrivalAt: null,
    bookingCutoffAt: "2026-01-15T07:00:00+07:00",
    baseFareAmount: 250000,
    status: "SCHEDULED",
    salesStatus: "OPEN",
    cancelledAt: null,
    cancellationReason: null,
    cancellationDescription: null,
    createdAt: "2026-01-10T09:30:00+07:00",
    updatedAt: "2026-01-10T09:30:00+07:00",
    ...overrides,
  };
}

export function makeAssignment(
  overrides: Partial<TripAssignmentResponse> = {}
): TripAssignmentResponse {
  return {
    tripId: "trip-1",
    vehicleId: "vehicle-1",
    driverId: "driver-1",
    driverName: "Nguyễn Văn Tài",
    driverPhone: "0912345678",
    assignedAt: "2026-01-10T10:00:00+07:00",
    ...overrides,
  };
}