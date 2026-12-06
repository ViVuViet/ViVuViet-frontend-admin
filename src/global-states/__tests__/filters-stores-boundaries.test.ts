import { beforeEach, describe, expect, it } from "vitest";

import { useChuyenFiltersStore } from "../chuyen-filters-store";
import { useDonDatFiltersStore } from "../don-dat-filters-store";
import { useKhachHangFiltersStore } from "../khach-hang-filters-store";
import { useTaiXeFiltersStore } from "../tai-xe-filters-store";
import { useTuyenDuongFiltersStore } from "../tuyen-duong-filters-store";
import { useXeFiltersStore } from "../xe-filters-store";

describe("filters stores — biên bổ sung", () => {
  beforeEach(() => {
    for (const store of [
      useChuyenFiltersStore,
      useDonDatFiltersStore,
      useKhachHangFiltersStore,
      useTaiXeFiltersStore,
      useTuyenDuongFiltersStore,
      useXeFiltersStore,
    ]) {
      store.getState().reset();
    }
  });

  it("setPage lưu nguyên giá trị (kể cả 0 và số lớn)", () => {
    useChuyenFiltersStore.getState().setPage(0);
    expect(useChuyenFiltersStore.getState().page).toBe(0);
    useChuyenFiltersStore.getState().setPage(9999);
    expect(useChuyenFiltersStore.getState().page).toBe(9999);
  });

  it("chuyen: setFilter chỉ đổi một khóa, giữ các khóa khác", () => {
    useChuyenFiltersStore.getState().setFilter("search", "VC");
    useChuyenFiltersStore.getState().setFilter("tuyen", "route-1");
    expect(useChuyenFiltersStore.getState().filters).toEqual({
      search: "VC",
      ngay: "",
      tuyen: "route-1",
      taixe: "all",
    });
  });

  it("chuyen: reset trả về filters mặc định đầy đủ", () => {
    useChuyenFiltersStore.getState().setFilter("search", "x");
    useChuyenFiltersStore.getState().setView("lich");
    useChuyenFiltersStore.getState().reset();
    expect(useChuyenFiltersStore.getState()).toMatchObject({
      view: "lich",
      tab: "all",
      page: 1,
      sortKey: null,
      sortDir: "asc",
    });
    expect(useChuyenFiltersStore.getState().filters).toEqual({
      search: "",
      ngay: "",
      tuyen: "all",
      taixe: "all",
    });
  });

  it("reset một store KHÔNG ảnh hưởng store khác", () => {
    useXeFiltersStore.getState().setSearch("29B");
    useTaiXeFiltersStore.getState().setSearch("Tài");

    useXeFiltersStore.getState().reset();

    expect(useXeFiltersStore.getState().search).toBe("");
    expect(useTaiXeFiltersStore.getState().search).toBe("Tài");
  });

  it("khach-hang/xe: toggleSort cùng cột đổi chiều, cột mới về asc", () => {
    useKhachHangFiltersStore.getState().toggleSort("veDaDat");
    useKhachHangFiltersStore.getState().toggleSort("veDaDat");
    useKhachHangFiltersStore.getState().toggleSort("ten");
    expect(useKhachHangFiltersStore.getState()).toMatchObject({
      sortKey: "ten",
      sortDir: "asc",
    });

    useXeFiltersStore.getState().toggleSort("trangThai");
    useXeFiltersStore.getState().toggleSort("trangThai");
    expect(useXeFiltersStore.getState()).toMatchObject({
      sortKey: "trangThai",
      sortDir: "desc",
    });
  });

  it("don-dat: setDepartureRange và setCustomerId đưa về trang 1", () => {
    useDonDatFiltersStore.setState({ page: 5 });
    useDonDatFiltersStore.getState().setCustomerId("cust-9");
    expect(useDonDatFiltersStore.getState()).toMatchObject({
      customerId: "cust-9",
      page: 1,
    });

    useDonDatFiltersStore.setState({ page: 5 });
    useDonDatFiltersStore.getState().setDepartureRange("2026-02-01", "");
    expect(useDonDatFiltersStore.getState()).toMatchObject({
      departureFrom: "2026-02-01",
      departureTo: "",
      page: 1,
    });
  });

  it("tuyen-duong: reset và biên trạng thái rỗng", () => {
    useTuyenDuongFiltersStore.getState().setTrangThai("paused");
    useTuyenDuongFiltersStore.getState().reset();
    expect(useTuyenDuongFiltersStore.getState()).toMatchObject({
      search: "",
      trangThai: "",
      page: 1,
    });
  });
});
