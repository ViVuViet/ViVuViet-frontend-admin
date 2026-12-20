import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TopRouteRow } from "../../_utils/map-dashboard";
import { TopRoutesPanel } from "../top-routes-panel";

function makeRoute(overrides: Partial<TopRouteRow> = {}): TopRouteRow {
  return {
    id: "route-1",
    code: "HN-VINH",
    name: "Hà Nội - Vinh",
    tripCount: 8,
    passengerCount: 120,
    revenue: 25000000,
    occupancy: 75,
    ...overrides,
  };
}

describe("TopRoutesPanel — top tuyến theo doanh thu", () => {
  it("chưa có dữ liệu thì hiển thị trạng thái rỗng", () => {
    render(<TopRoutesPanel rows={[]} />);

    expect(screen.getByText("Chưa có dữ liệu tuyến")).toBeInTheDocument();
  });

  it("hiển thị hạng, tuyến, số chuyến, số vé và doanh thu", () => {
    render(
      <TopRoutesPanel
        rows={[
          makeRoute(),
          makeRoute({
            id: "route-2",
            code: "HN-HUE",
            name: "Hà Nội - Huế",
            revenue: 10000000,
          }),
        ]}
      />,
    );

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Hà Nội - Vinh")).toBeInTheDocument();
    expect(screen.getByText(/HN-VINH · 8 chuyến · 120 vé · lấp 75%/)).toBeInTheDocument();
    expect(screen.getByText("25.000.000đ")).toBeInTheDocument();
    expect(screen.getByText("10.000.000đ")).toBeInTheDocument();
  });

  it("không có tỉ lệ lấp thì ẩn phần trăm", () => {
    render(<TopRoutesPanel rows={[makeRoute({ occupancy: null })]} />);

    expect(screen.queryByText(/lấp/)).toBeNull();
  });
});
