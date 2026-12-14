import type {
  VehicleResponse,
  VehicleSeatLayoutResponse,
} from "@/api/xe/api/types";

export function makeVehicle(
  overrides: Partial<VehicleResponse> = {}
): VehicleResponse {
  return {
    id: "vehicle-1",
    companyId: "company-1",
    plateNumber: "29B-12345",
    vehicleModel: "Ford Transit",
    passengerCapacity: 16,
    inspectionExpiresOn: "2027-01-01",
    vehicleType: "BUS",
    manufacturingYear: 2022,
    fuelType: "DIESEL",
    color: "Trắng",
    hasSeatLayout: false,
    configuredSeatCount: 0,
    status: "ACTIVE",
    createdAt: "2026-01-01T00:00:00+07:00",
    updatedAt: "2026-01-01T00:00:00+07:00",
    ...overrides,
  };
}

export function makeSeatLayout(
  overrides: Partial<VehicleSeatLayoutResponse> = {}
): VehicleSeatLayoutResponse {
  return {
    vehicleId: "vehicle-1",
    seatLayoutId: "layout-1",
    name: "Sơ đồ 16 chỗ",
    seats: [
      { id: "s1", seatCode: "A01", rowNo: 1, columnNo: 1 },
      { id: "s2", seatCode: "A02", rowNo: 1, columnNo: 2 },
      { id: "s3", seatCode: "B01", rowNo: 2, columnNo: 1 },
      { id: "s4", seatCode: "B02", rowNo: 2, columnNo: 2 },
    ],
    ...overrides,
  };
}