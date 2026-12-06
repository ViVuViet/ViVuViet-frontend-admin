import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DOANH_THU_PERIOD_OPTIONS,
  useDoanhThuStore,
} from "../doanh-thu-store";

describe("doanh-thu-store — kỳ lọc doanh thu", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T09:00:00+07:00"));
    useDoanhThuStore.setState({ period: "thang-nay" });
  });
  afterEach(() => vi.useRealTimers());

  it("5 lựa chọn kỳ và mặc định là thang-nay", () => {
    expect(DOANH_THU_PERIOD_OPTIONS.map((o) => o.value)).toEqual([
      "hom-nay",
      "tuan-nay",
      "thang-nay",
      "thang-truoc",
      "tuy-chon",
    ]);
  });

  it("hom-nay → from = to = hôm nay", () => {
    useDoanhThuStore.getState().setPeriod("hom-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "hom-nay",
      from: "2026-01-15",
      to: "2026-01-15",
    });
  });

  it("tuan-nay → từ thứ Hai tới hôm nay", () => {
    useDoanhThuStore.getState().setPeriod("tuan-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-01-12",
      to: "2026-01-15",
    });
  });

  it("thang-nay → từ mùng 1 tới hôm nay", () => {
    useDoanhThuStore.getState().setPeriod("thang-nay");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-01-01",
      to: "2026-01-15",
    });
  });

  it("thang-truoc → trọn tháng trước", () => {
    useDoanhThuStore.getState().setPeriod("thang-truoc");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2025-12-01",
      to: "2025-12-31",
    });
  });

  it("tuy-chon chỉ đổi period, giữ nguyên khoảng ngày", () => {
    useDoanhThuStore.getState().setPeriod("thang-nay");
    useDoanhThuStore.getState().setPeriod("tuy-chon");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "tuy-chon",
      from: "2026-01-01",
      to: "2026-01-15",
    });
  });

  it("setCustomRange lưu khoảng tùy chọn", () => {
    useDoanhThuStore.getState().setCustomRange("2026-03-01", "2026-03-10");
    expect(useDoanhThuStore.getState()).toMatchObject({
      period: "tuy-chon",
      from: "2026-03-01",
      to: "2026-03-10",
    });
  });

  it("setCustomRange đảo ngược → kẹp to không nhỏ hơn from", () => {
    useDoanhThuStore.getState().setCustomRange("2026-03-10", "2026-03-01");
    expect(useDoanhThuStore.getState()).toMatchObject({
      from: "2026-03-10",
      to: "2026-03-10",
    });
  });

  it("setCustomRange rỗng → to = from (không crash)", () => {
    useDoanhThuStore.getState().setCustomRange("", "");
    const { from, to } = useDoanhThuStore.getState();
    expect(from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(to).toBe(from);
  });
});
