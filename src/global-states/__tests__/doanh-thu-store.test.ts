import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDoanhThuStore } from "../doanh-thu-store";

describe("doanh-thu-store — kỳ báo cáo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
    useDoanhThuStore.setState({ period: "thang-nay" });
  });

  afterEach(() => vi.useRealTimers());

  it("hôm nay", () => {
    useDoanhThuStore.getState().setPeriod("hom-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "hom-nay",
      from: "2026-01-15",
      to: "2026-01-15",
    });
  });

  it("tuần này tính từ thứ Hai", () => {
    useDoanhThuStore.getState().setPeriod("tuan-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-01-12",
      to: "2026-01-15",
    });
  });

  it("tháng này", () => {
    useDoanhThuStore.getState().setPeriod("thang-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-01-01",
      to: "2026-01-15",
    });
  });

  it("tháng trước qua ranh giới năm", () => {
    useDoanhThuStore.setState({ from: "2026-01-01", to: "2026-01-15" });
    useDoanhThuStore.getState().setPeriod("thang-truoc");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2025-12-01",
      to: "2025-12-31",
    });
  });

  it("chọn tuỳ chọn giữ nguyên khoảng hiện tại", () => {
    useDoanhThuStore.setState({ from: "2026-01-02", to: "2026-01-09" });
    useDoanhThuStore.getState().setPeriod("tuy-chon");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "tuy-chon",
      from: "2026-01-02",
      to: "2026-01-09",
    });
  });

  it("setCustomRange chuẩn hoá khoảng đảo ngược và thiếu đầu", () => {
    useDoanhThuStore.getState().setCustomRange("2026-02-01", "2026-01-01");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "tuy-chon",
      from: "2026-02-01",
      to: "2026-02-01",
    });

    useDoanhThuStore.getState().setCustomRange("2026-02-10", "");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-02-10",
      to: "2026-02-10",
    });
  });
});