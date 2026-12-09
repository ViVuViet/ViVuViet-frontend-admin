import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useKhachHangFiltersStore } from "@/global-states/khach-hang-filters-store";

import { KhachHangFilters } from "../khach-hang-filters";

function resetStore() {
  useKhachHangFiltersStore.setState({
    search: "",
    page: 1,
    sortKey: null,
    sortDir: "asc",
  });
}

describe("KhachHangFilters — bộ lọc danh sách khách hàng", () => {
  beforeEach(resetStore);

  it("hiển thị số tài khoản khớp và trang hiện tại khi có kết quả", () => {
    render(<KhachHangFilters filteredCount={7} page={2} pageCount={3} />);

    expect(
      screen.getByText("Tìm thấy 7 tài khoản · trang 2/3"),
    ).toBeInTheDocument();
  });

  it("hiển thị thông báo riêng khi không có tài khoản nào khớp", () => {
    render(<KhachHangFilters filteredCount={0} page={1} pageCount={1} />);

    expect(
      screen.getByText("Không có tài khoản nào khớp bộ lọc"),
    ).toBeInTheDocument();
  });

  it("gõ từ khóa cập nhật search và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useKhachHangFiltersStore.setState({ page: 4 });
    render(<KhachHangFilters filteredCount={3} page={4} pageCount={4} />);

    await user.type(screen.getByLabelText("Tìm kiếm"), "Trần");

    const state = useKhachHangFiltersStore.getState();
    expect(state.search).toBe("Trần");
    expect(state.page).toBe(1);
  });

  it("nút 'Đặt lại bộ lọc' xóa từ khóa và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useKhachHangFiltersStore.setState({ search: "abc", page: 3 });
    render(<KhachHangFilters filteredCount={0} page={1} pageCount={1} />);

    await user.click(screen.getByRole("button", { name: /Đặt lại bộ lọc/ }));

    const state = useKhachHangFiltersStore.getState();
    expect(state.search).toBe("");
    expect(state.page).toBe(1);
  });
});
