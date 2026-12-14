import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CompanyBookingStatusCountsResponse } from "@/api/don-dat/api/types";
import { useDonDatFiltersStore } from "@/global-states/don-dat-filters-store";

import { DonDatToolbar } from "../don-dat-toolbar";

const COUNTS: CompanyBookingStatusCountsResponse = {
  all: 10,
  booked: 3,
  pickedUp: 2,
  completed: 2,
  noShow: 1,
  cancelled: 1,
  holding: 1,
  expired: 0,
};

function resetStore() {
  useDonDatFiltersStore.setState({
    tab: "all",
    search: "",
    departureFrom: "",
    departureTo: "",
    customerId: null,
    page: 1,
  });
}

function renderToolbar(
  props: Partial<Parameters<typeof DonDatToolbar>[0]> = {},
) {
  const onClearCustomer = props.onClearCustomer ?? vi.fn();
  const onReset = props.onReset ?? vi.fn();
  return {
    onClearCustomer,
    onReset,
    ...render(
      <DonDatToolbar
        counts={COUNTS}
        customerId={null}
        customerName=""
        customerLoading={false}
        {...props}
        onClearCustomer={onClearCustomer}
        onReset={onReset}
      />,
    ),
  };
}

describe("DonDatToolbar — bộ lọc đơn đặt", () => {
  beforeEach(resetStore);

  it("hiển thị số đếm theo từng tab trạng thái", () => {
    renderToolbar();

    const allTab = screen.getByRole("tab", { name: /Tất cả/ });
    expect(within(allTab).getByText("10")).toBeInTheDocument();
    const bookedTab = screen.getByRole("tab", { name: /Đã đặt/ });
    expect(within(bookedTab).getByText("3")).toBeInTheDocument();
    const expiredTab = screen.getByRole("tab", { name: /Hết hạn/ });
    expect(within(expiredTab).getByText("0")).toBeInTheDocument();
  });

  it("chọn tab cập nhật store.tab và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useDonDatFiltersStore.setState({ page: 4 });
    renderToolbar();

    await user.click(screen.getByRole("tab", { name: /Đã hủy/ }));

    expect(useDonDatFiltersStore.getState().tab).toBe("cancelled");
    expect(useDonDatFiltersStore.getState().page).toBe(1);
  });

  it("gõ tìm kiếm cập nhật store.search", async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.type(screen.getByLabelText("Tìm kiếm"), "BK-9");

    expect(useDonDatFiltersStore.getState().search).toBe("BK-9");
  });

  it("hiển thị băng lọc theo khách hàng và nút bỏ lọc", async () => {
    const user = userEvent.setup();
    const { onClearCustomer } = renderToolbar({
      customerId: "kh-1",
      customerName: "Trần Thị B",
    });

    expect(screen.getByText("Đơn của Trần Thị B")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Bỏ lọc/ }));
    expect(onClearCustomer).toHaveBeenCalledTimes(1);
  });

  it("đang tải thông tin khách thì hiển thị nhãn tải", () => {
    renderToolbar({
      customerId: "kh-1",
      customerName: "",
      customerLoading: true,
    });

    expect(screen.getByText("Đang tải thông tin khách...")).toBeInTheDocument();
  });

  it("nút 'Đặt lại' gọi onReset", async () => {
    const user = userEvent.setup();
    const { onReset } = renderToolbar();

    await user.click(screen.getByRole("button", { name: /Đặt lại/ }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
