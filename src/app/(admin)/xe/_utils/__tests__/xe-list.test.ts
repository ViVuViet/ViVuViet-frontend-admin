import { describe, expect, it } from "vitest";

import type { Xe } from "../../_data/vehicles";
import {
  XE_PAGE_SIZE,
  collectSoChoOptions,
  computePageCount,
  computeXeStats,
  filterVehicles,
  sortVehicles,
} from "../xe-list";

function xe(overrides: Partial<Xe> = {}): Xe {
  return {
    id: "vehicle-1",
    bienSo: "29B-12345",
    loaiXe: "Ford Transit",
    soCho: 16,
    hasSeatLayout: false,
    trangThai: "Đang hoạt động",
    ...overrides,
  };
}

const VEHICLES: Xe[] = [
  xe({ id: "1", bienSo: "30A-002", soCho: 29, trangThai: "Đang bảo trì" }),
  xe({ id: "2", bienSo: "29B-001", soCho: 16, trangThai: "Đang hoạt động" }),
  xe({ id: "3", bienSo: "51C-003", soCho: 45, trangThai: "Ngưng sử dụng" }),
  xe({ id: "4", bienSo: "29B-001", soCho: 16, trangThai: "Đang hoạt động" }),
];

describe("filterVehicles", () => {
  it("lọc theo sức chứa chính xác; null giữ nguyên danh sách", () => {
    expect(filterVehicles(VEHICLES, { soCho: null })).toHaveLength(4);
    expect(filterVehicles(VEHICLES, { soCho: 16 }).map((x) => x.id)).toEqual([
      "2",
      "4",
    ]);
    expect(filterVehicles(VEHICLES, { soCho: 99 })).toEqual([]);
  });
});

describe("sortVehicles", () => {
  it("không sắp xếp khi sortKey null", () => {
    expect(sortVehicles(VEHICLES, null, "asc")).toBe(VEHICLES);
  });

  it("sắp xếp theo biển số tăng/giảm và không mutate mảng gốc", () => {
    expect(
      sortVehicles(VEHICLES, "bienSo", "asc").map((x) => x.bienSo),
    ).toEqual(["29B-001", "29B-001", "30A-002", "51C-003"]);
    expect(
      sortVehicles(VEHICLES, "bienSo", "desc").map((x) => x.bienSo),
    ).toEqual(["51C-003", "30A-002", "29B-001", "29B-001"]);
    expect(VEHICLES.map((x) => x.id)).toEqual(["1", "2", "3", "4"]);
  });

  it("sắp xếp theo sức chứa và trạng thái", () => {
    expect(sortVehicles(VEHICLES, "soCho", "asc").map((x) => x.soCho)).toEqual([
      16, 16, 29, 45,
    ]);
    expect(
      sortVehicles(VEHICLES, "trangThai", "asc")[0].trangThai,
    ).toBe("Đang bảo trì");
  });
});

describe("phân trang / thống kê / lựa chọn sức chứa", () => {
  it("computePageCount luôn tối thiểu 1 trang", () => {
    expect(computePageCount(0)).toBe(1);
    expect(computePageCount(XE_PAGE_SIZE)).toBe(1);
    expect(computePageCount(XE_PAGE_SIZE + 1)).toBe(2);
  });

  it("collectSoChoOptions lấy duy nhất, tăng dần, kèm giá trị đang chọn", () => {
    expect(collectSoChoOptions(VEHICLES, null)).toEqual([16, 29, 45]);
    expect(collectSoChoOptions(VEHICLES, 7)).toEqual([7, 16, 29, 45]);
  });

  it("computeXeStats cộng khớp tổng số xe", () => {
    const stats = computeXeStats(VEHICLES);
    expect(stats).toEqual({
      total: 4,
      hoatDong: 2,
      baoTri: 1,
      ngungSuDung: 1,
    });
    expect(stats.hoatDong + stats.baoTri + stats.ngungSuDung).toBe(stats.total);
  });
});