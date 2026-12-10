import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useKhachHangFiltersStore } from "@/global-states/khach-hang-filters-store";

import { KhachHangEmptyState } from "../khach-hang-empty-state";

describe("KhachHangEmptyState — không có kết quả", () => {
  beforeEach(() =>
    useKhachHangFiltersStore.setState({
      search: "",
      page: 1,
      sortKey: null,
      sortDir: "asc",
    }),
  );

  it("hiển thị tiêu đề gợi ý và nút đặt lại bộ lọc", () => {
    render(<KhachHangEmptyState />);

    expect(screen.getByText("Không tìm thấy khách hàng")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Đặt lại bộ lọc" }),
    ).toBeInTheDocument();
  });

  it("bấm đặt lại xóa bộ lọc đang áp dụng trong store", async () => {
    const user = userEvent.setup();
    useKhachHangFiltersStore.setState({ search: "khong-ton-tai", page: 3 });
    render(<KhachHangEmptyState />);

    await user.click(screen.getByRole("button", { name: "Đặt lại bộ lọc" }));

    expect(useKhachHangFiltersStore.getState().search).toBe("");
    expect(useKhachHangFiltersStore.getState().page).toBe(1);
  });
});
