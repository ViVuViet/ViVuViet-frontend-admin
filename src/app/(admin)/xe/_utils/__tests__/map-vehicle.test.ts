import { describe, expect, it } from "vitest";

import { makeVehicle } from "@/test/fixtures/vehicles";
import {
  XE_TRANG_THAI_TO_STATUS,
  mapVehicle,
  mapVehicles,
} from "../map-vehicle";

describe("mapVehicle — VehicleResponse → view-model xe", () => {
  it("map đủ trường với trạng thái ACTIVE", () => {
    expect(mapVehicle(makeVehicle())).toEqual({
      id: "vehicle-1",
      bienSo: "29B-12345",
      loaiXe: "Ford Transit",
      soCho: 16,
      hasSeatLayout: false,
      trangThai: "Đang hoạt động",
    });
  });

  it("map đúng nhãn cho MAINTENANCE và RETIRED", () => {
    expect(mapVehicle(makeVehicle({ status: "MAINTENANCE" })).trangThai).toBe(
      "Đang bảo trì",
    );
    expect(mapVehicle(makeVehicle({ status: "RETIRED" })).trangThai).toBe(
      "Ngưng sử dụng",
    );
  });

  it("giữ cờ hasSeatLayout khi xe đã cấu hình ghế (BUG-ADM-13)", () => {
    expect(mapVehicle(makeVehicle({ hasSeatLayout: true })).hasSeatLayout).toBe(
      true,
    );
  });

  it("mapVehicles map từng phần tử; danh sách rỗng → rỗng", () => {
    expect(mapVehicles([])).toEqual([]);
    expect(
      mapVehicles([makeVehicle(), makeVehicle({ id: "v2", plateNumber: "30A-1" })])
        .map((v) => v.id),
    ).toEqual(["vehicle-1", "v2"]);
  });
});

describe("XE_TRANG_THAI_TO_STATUS — nhãn UI → trạng thái backend (nghịch đảo)", () => {
  it("là hàm ngược của bảng map trạng thái", () => {
    expect(XE_TRANG_THAI_TO_STATUS).toEqual({
      "Đang hoạt động": "ACTIVE",
      "Đang bảo trì": "MAINTENANCE",
      "Ngưng sử dụng": "RETIRED",
    });
  });
});
