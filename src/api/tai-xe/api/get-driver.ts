import { authApi } from "../../method";

import type {
  CompanyDriverResponse,
  CompanyDriverTripResponse,
  DriverAssignmentStatus,
} from "./types";
import type { TripStatus } from "@/api/chuyen/api/types";

export type BackendDriverResponse = Omit<
  CompanyDriverResponse,
  "profileId" | "updatedAt"
> & {
  driverProfileId?: string | null;
  profileId?: string | null;
  updatedAt?: string;
};

export type BackendDriverDetailResponse = {
  driver: BackendDriverResponse;
  recentTrips: {
    tripId: string;
    tripCode: string;
    routeName: string;
    departureAt: string;
    expectedArrivalAt: string;
    tripStatus: TripStatus;
    assignmentStatus: DriverAssignmentStatus;
  }[];
};

export function mapDriver(d: BackendDriverResponse): CompanyDriverResponse {
  return {
    ...d,
    profileId: d.profileId ?? d.driverProfileId ?? null,
    updatedAt: d.updatedAt ?? d.createdAt,
  };
}

export function getDriverDetailAPI(
  companyId: string,
  driverId: string
): Promise<BackendDriverDetailResponse> {
  return authApi.get<BackendDriverDetailResponse>(
    `/bus-companies/${companyId}/drivers/${driverId}`
  );
}

/* Gọi API chi tiết tài xế (1 API gộp driver + recentTrips). */
export async function getDriverAPI(
  companyId: string,
  driverId: string
): Promise<CompanyDriverResponse> {
  const detail = await getDriverDetailAPI(companyId, driverId);
  return mapDriver(detail.driver);
}

export function mapRecentTrips(
  trips: BackendDriverDetailResponse["recentTrips"]
): CompanyDriverTripResponse[] {
  return (trips ?? []).map((t) => ({
    tripId: t.tripId,
    tripCode: t.tripCode,
    routeName: t.routeName,
    departureAt: t.departureAt,
    expectedArrivalAt: t.expectedArrivalAt,
    status: t.tripStatus,
    assignmentStatus: t.assignmentStatus,
    assignedAt: t.departureAt,
  }));
}
