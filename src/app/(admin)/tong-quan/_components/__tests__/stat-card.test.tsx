import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { StatKpi } from "../../_data/tong-quan";
import { StatCard } from "../stat-card";

function makeKpi(overrides: Partial<StatKpi> = {}): StatKpi {
  return {
    id: "total-trips",
    label: "Tổng chuyến",
    icon: "i-car",
    iconTone: "sky",
    value: "20",
    trend: "good",
    trendIcon: "i-trending-up",
    trendText: "+11%",
    delta: "10 hoàn thành",
    ...overrides,
  };
}

describe("StatCard — thẻ chỉ số tổng quan", () => {
  it("hiển thị nhãn, giá trị, xu hướng và mô tả phụ", () => {
    render(<StatCard kpi={makeKpi()} />);

    expect(screen.getByText("Tổng chuyến")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("+11%")).toBeInTheDocument();
    expect(screen.getByText("10 hoàn thành")).toBeInTheDocument();
  });

  it("nối đơn vị vào giá trị khi có unit", () => {
    render(<StatCard kpi={makeKpi({ value: "5", unit: "chuyến" })} />);

    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("chuyến")).toBeInTheDocument();
  });

  it("chỉ số cảnh báo tô màu cam cho giá trị", () => {
    render(<StatCard kpi={makeKpi({ value: "0", warn: true })} />);

    expect(screen.getByText("0").className).toContain("orange");
  });

  it("xu hướng xấu dùng tông màu đỏ", () => {
    render(
      <StatCard
        kpi={makeKpi({ trend: "bad", trendText: "-5%", trendIcon: "i-trending-down" })}
      />,
    );

    expect(screen.getByText("-5%").className).toContain("red");
  });
});
