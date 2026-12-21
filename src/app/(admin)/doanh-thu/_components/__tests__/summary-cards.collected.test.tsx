import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeRevenueReport } from "@/test/fixtures/revenue";

import type { DoanhThuReport } from "../../_utils/map-report";
import { mapRevenueReport } from "../../_utils/map-report";
import { useDoanhThuReport } from "../../_hooks/use-doanh-thu-report";
import { SummaryCards } from "../summary-cards";

vi.mock("../../_hooks/use-doanh-thu-report", () => ({
  useDoanhThuReport: vi.fn(),
}));

type HookReturn = ReturnType<typeof useDoanhThuReport>;

function makeReport(
  overrides: Partial<DoanhThuReport> = {}
): DoanhThuReport {
  return { ...mapRevenueReport(makeRevenueReport()), ...overrides };
}

function mockHook(report: DoanhThuReport | null) {
  vi.mocked(useDoanhThuReport).mockReturnValue({
    companyId: "cmp-1",
    report,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  } as unknown as HookReturn);
}

beforeEach(() => {
  mockHook(makeReport());
});

describe("SummaryCards — thẻ thực thu (BUG-04)", () => {
  it("thẻ Doanh thu thực thu dùng collectedRevenue, không dùng ticketValue", () => {
    mockHook(makeReport({ ticketValue: 10_000_000, collectedRevenue: 7_500_000 }));
    render(<SummaryCards />);

    const cards = screen.getAllByRole("article");
    expect(within(cards[0]).getByText("7.500.000đ")).toBeInTheDocument();
    expect(within(cards[0]).queryByText("10.000.000đ")).not.toBeInTheDocument();
  });

  it("phụ đề thực thu và thẻ Vé đã thu dùng collectedTickets", () => {
    mockHook(makeReport({ collectedTickets: 30 }));
    render(<SummaryCards />);

    const cards = screen.getAllByRole("article");
    expect(within(cards[0]).getByText(/30 vé đã thu/)).toBeInTheDocument();
    expect(within(cards[1]).getByText("30")).toBeInTheDocument();
    expect(within(cards[1]).queryByText("40")).not.toBeInTheDocument();
  });

  it("có vé đã hủy đã thu → hiện dòng chờ hoàn kèm số tiền", () => {
    mockHook(
      makeReport({
        collectedTickets: 30,
        cancelledCollectedRevenue: 200_000,
        cancelledCollectedTickets: 1,
      })
    );
    render(<SummaryCards />);

    const cards = screen.getAllByRole("article");
    expect(
      within(cards[0]).getByText(
        /30 vé đã thu · Trong đó vé đã hủy: 200\.000đ chờ hoàn/
      )
    ).toBeInTheDocument();
  });

  it("chưa có dữ liệu → thẻ thực thu 0đ và phụ đề rỗng", () => {
    mockHook(null);
    render(<SummaryCards />);

    const cards = screen.getAllByRole("article");
    expect(within(cards[0]).getByText("0đ")).toBeInTheDocument();
    expect(
      within(cards[0]).getByText("Chưa có dữ liệu trong kỳ đã chọn")
    ).toBeInTheDocument();
    expect(within(cards[1]).getByText("0")).toBeInTheDocument();
  });

  it("thẻ Giá vé trung bình vẫn tính trên ticketValue/tickets", () => {
    mockHook(
      makeReport({ tickets: 40, ticketValue: 10_000_000, collectedRevenue: 7_500_000 })
    );
    render(<SummaryCards />);

    const cards = screen.getAllByRole("article");
    expect(within(cards[2]).getByText("250.000đ")).toBeInTheDocument();
    expect(within(cards[2]).queryByText("7.500.000đ")).not.toBeInTheDocument();
  });
});
