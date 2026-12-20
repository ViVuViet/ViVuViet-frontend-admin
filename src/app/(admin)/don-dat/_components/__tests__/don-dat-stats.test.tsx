import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CompanyBookingStatisticsResponse } from "@/api/don-dat/api/types";

import { DonDatStats } from "../don-dat-stats";

const STATS: CompanyBookingStatisticsResponse = {
  date: "11/12/2026",
  timezone: "Asia/Ho_Chi_Minh",
  todayBookings: 5,
  bookedTickets: 12,
  totalTicketAmount: 1500000,
  currency: "VND",
};

describe("DonDatStats — số liệu đơn đặt", () => {
  it("không render khi chưa chọn hãng", () => {
    const { container } = render(
      <DonDatStats companyId="" statistics={null} loading={false} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("đang tải và chưa có số liệu thì hiển thị trạng thái tải", () => {
    render(<DonDatStats companyId="c1" statistics={null} loading />);
    expect(
      screen.getByText("Đang tải số liệu đơn đặt..."),
    ).toBeInTheDocument();
  });

  it("hiển thị số đơn, số vé và giá trị vé định dạng tiền", () => {
    render(<DonDatStats companyId="c1" statistics={STATS} loading={false} />);

    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("1.500.000đ")).toBeInTheDocument();
    expect(screen.getByText(/11\/12\/2026/)).toBeInTheDocument();
  });

  it("không có số liệu (không tải) thì hiển thị 0 và gạch dài", () => {
    render(<DonDatStats companyId="c1" statistics={null} loading={false} />);

    expect(screen.getAllByText("0").length).toBe(2);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("Chưa có dữ liệu hôm nay")).toBeInTheDocument();
  });
});
