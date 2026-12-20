import { beforeEach, describe, expect, it } from "vitest";

import { useChuyenFiltersStore } from "../chuyen-filters-store";
import { useDonDatFiltersStore } from "../don-dat-filters-store";
import { useKhachHangFiltersStore } from "../khach-hang-filters-store";
import { useTaiXeFiltersStore } from "../tai-xe-filters-store";
import { useTuyenDuongFiltersStore } from "../tuyen-duong-filters-store";
import { useXeFiltersStore } from "../xe-filters-store";

describe("chuyen-filters-store", () => {
  beforeEach(() => useChuyenFiltersStore.getState().reset());

  it("đổi tab/bộ lọc đưa về trang 1", () => {
    useChuyenFiltersStore.setState({ page: 3 });
    useChuyenFiltersStore.getState().setTab("dang-thuc-hien");
    expect(useChuyenFiltersStore.getState().page).toBe(1);

    useChuyenFiltersStore.setState({ page: 3 });
    useChuyenFiltersStore.getState().setFilter("search", "VC-1");
    expect(useChuyenFiltersStore.getState().page).toBe(1);
    expect(useChuyenFiltersStore.getState().filters.search).toBe("VC-1");
  });

  it("toggleSort đổi chiều khi cùng cột, đặt lại khi cột mới", () => {
    useChuyenFiltersStore.getState().toggleSort("ma");
    expect(useChuyenFiltersStore.getState()).toMatchObject({
      sortKey: "ma",
      sortDir: "asc",
    });
    useChuyenFiltersStore.getState().toggleSort("ma");
    expect(useChuyenFiltersStore.getState().sortDir).toBe("desc");
    useChuyenFiltersStore.getState().toggleSort("giaVe");
    expect(useChuyenFiltersStore.getState()).toMatchObject({
      sortKey: "giaVe",
      sortDir: "asc",
    });
  });

  it("reset trả toàn bộ mặc định", () => {
    useChuyenFiltersStore.getState().setFilter("ngay", "2026-01-15");
    useChuyenFiltersStore.getState().toggleSort("ma");
    useChuyenFiltersStore.getState().reset();
    expect(useChuyenFiltersStore.getState()).toMatchObject({
      tab: "all",
      filters: { search: "", ngay: "", tuyen: "all", taixe: "all" },
      page: 1,
      sortKey: null,
      sortDir: "asc",
    });
  });
});

describe("don-dat-filters-store", () => {
  beforeEach(() => useDonDatFiltersStore.getState().reset());

  it("mọi thay đổi bộ lọc đưa về trang 1", () => {
    useDonDatFiltersStore.setState({ page: 4 });
    useDonDatFiltersStore.getState().setSearch("BK");
    expect(useDonDatFiltersStore.getState().page).toBe(1);

    useDonDatFiltersStore.setState({ page: 4 });
    useDonDatFiltersStore
      .getState()
      .setDepartureRange("2026-01-01", "2026-01-31");
    expect(useDonDatFiltersStore.getState()).toMatchObject({
      departureFrom: "2026-01-01",
      departureTo: "2026-01-31",
      page: 1,
    });

    useDonDatFiltersStore.getState().setCustomerId("customer-1");
    expect(useDonDatFiltersStore.getState().customerId).toBe("customer-1");
  });

  it("reset trả customerId rỗng (đã đồng bộ, không lọc)", () => {
    useDonDatFiltersStore.getState().reset();
    expect(useDonDatFiltersStore.getState()).toMatchObject({
      tab: "all",
      search: "",
      customerId: "",
      page: 1,
    });
  });

  it("setDepartureRange đảo lại khi 'từ' sau 'đến' (BUG-ADM: from > to)", () => {
    useDonDatFiltersStore
      .getState()
      .setDepartureRange("2026-03-15", "2026-03-01");

    expect(useDonDatFiltersStore.getState()).toMatchObject({
      departureFrom: "2026-03-01",
      departureTo: "2026-03-15",
    });
  });
});

describe("xe-filters-store", () => {
  beforeEach(() => useXeFiltersStore.getState().reset());

  it("đổi lọc đưa về trang 1, toggle sort hai chiều", () => {
    useXeFiltersStore.setState({ page: 3 });
    useXeFiltersStore.getState().setSoCho(16);
    expect(useXeFiltersStore.getState()).toMatchObject({
      soCho: 16,
      page: 1,
    });

    useXeFiltersStore.getState().toggleSort("soCho");
    expect(useXeFiltersStore.getState().sortDir).toBe("asc");
    useXeFiltersStore.getState().toggleSort("soCho");
    expect(useXeFiltersStore.getState().sortDir).toBe("desc");
  });

  it("reset xoá sort/lọc", () => {
    useXeFiltersStore.getState().setSoCho(29);
    useXeFiltersStore.getState().toggleSort("bienSo");
    useXeFiltersStore.getState().reset();
    expect(useXeFiltersStore.getState()).toMatchObject({
      search: "",
      soCho: null,
      trangThai: "",
      page: 1,
      sortKey: null,
      sortDir: "asc",
    });
  });
});

describe("tai-xe / tuyen-duong / khach-hang filters", () => {
  beforeEach(() => {
    useTaiXeFiltersStore.getState().reset();
    useTuyenDuongFiltersStore.getState().reset();
    useKhachHangFiltersStore.getState().reset();
  });

  it("tai-xe reset và đổi lọc", () => {
    useTaiXeFiltersStore.getState().setTrangThai("LOCKED");
    expect(useTaiXeFiltersStore.getState()).toMatchObject({
      trangThai: "LOCKED",
      page: 1,
    });
    useTaiXeFiltersStore.getState().reset();
    expect(useTaiXeFiltersStore.getState()).toMatchObject({
      search: "",
      trangThai: "",
      page: 1,
    });
  });

  it("tuyen-duong reset và đổi lọc", () => {
    useTuyenDuongFiltersStore.getState().setTrangThai("active");
    expect(useTuyenDuongFiltersStore.getState().trangThai).toBe("active");
    useTuyenDuongFiltersStore.getState().reset();
    expect(useTuyenDuongFiltersStore.getState()).toMatchObject({
      search: "",
      trangThai: "",
      page: 1,
    });
  });

  it("khach-hang toggle sort và reset", () => {
    useKhachHangFiltersStore.getState().toggleSort("ten");
    useKhachHangFiltersStore.getState().toggleSort("ten");
    expect(useKhachHangFiltersStore.getState()).toMatchObject({
      sortKey: "ten",
      sortDir: "desc",
    });

    useKhachHangFiltersStore.getState().setSearch("B");
    expect(useKhachHangFiltersStore.getState().page).toBe(1);

    useKhachHangFiltersStore.getState().reset();
    expect(useKhachHangFiltersStore.getState()).toMatchObject({
      search: "",
      page: 1,
      sortKey: null,
      sortDir: "asc",
    });
  });
});