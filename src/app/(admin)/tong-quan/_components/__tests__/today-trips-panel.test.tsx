import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TodayTripRow } from "../../_utils/map-dashboard";
import { TodayTripsPanel } from "../today-trips-panel";

function makeTrip(overrides: Partial<TodayTripRow> = {}): TodayTripRow {
  return {
    id: "trip-1",
    code: "VC-1001",
    routeName: "Hà Nội - Vinh",
    routeSub: "BX Hà Nội → Vinh",
    time: "08:00",
    driver: "Nguyễn Văn Tài",
    vehicle: "29B-12345",
    statusLabel: "Đang chạy",
    statusClass: "badge--orange",
    lateMinutes: 0,
    ...overrides,
  };
}

describe("TodayTripsPanel — chuyến hôm nay", () => {
  it("chưa có chuyến thì hiển thị trạng thái rỗng", () => {
    render(<TodayTripsPanel rows={[]} />);

    expect(screen.getByText("Chưa có chuyến hôm nay")).toBeInTheDocument();
  });

  it("hiển thị thông tin chuyến khi có dữ liệu", () => {
    render(<TodayTripsPanel rows={[makeTrip()]} />);

    expect(screen.getByText("1 chuyến khởi hành")).toBeInTheDocument();
    expect(screen.getByText("VC-1001")).toBeInTheDocument();
    expect(screen.getByText("Hà Nội - Vinh")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn Tài")).toBeInTheDocument();
    expect(screen.getByText("29B-12345")).toBeInTheDocument();
  });

  it("chuyến trễ hiển thị badge số phút", () => {
    render(<TodayTripsPanel rows={[makeTrip({ lateMinutes: 15 })]} />);

    const row = screen.getByText("VC-1001").closest("tr")!;
    expect(within(row).getByText("Trễ 15 phút")).toBeInTheDocument();
  });
});
