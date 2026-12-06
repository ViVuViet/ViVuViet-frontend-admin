import type { RouteResponse } from "@/api/tuyen-duong/api/types";

export function makeRoute(
  overrides: Partial<RouteResponse> = {}
): RouteResponse {
  return {
    id: "route-1",
    companyId: "company-1",
    code: "HN-VINH",
    name: "Tên tuyến lệch trong DB",
    originAreaId: "area-hn",
    originAreaCode: "HN",
    originAreaName: "Hà Nội",
    destinationAreaId: "area-vinh",
    destinationAreaCode: "NA",
    destinationAreaName: "Vinh",
    distanceKm: 320,
    durationMinutes: 360,
    baseFareAmount: 250000,
    tripCount: 8,
    status: "ACTIVE",
    createdAt: "2026-01-01T00:00:00+07:00",
    updatedAt: "2026-01-10T00:00:00+07:00",
    ...overrides,
  };
}