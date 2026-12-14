import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useTaiXeFiltersStore } from "@/global-states/tai-xe-filters-store";

import { TaiXeFilters } from "../tai-xe-filters";

function resetStore() {
  useTaiXeFiltersStore.setState({ search: "", trangThai: "", page: 1 });
}

describe("TaiXeFilters — bộ lọc danh sách tài xế", () => {
  beforeEach(resetStore);

  it("hiển thị tổng số tài xế", () => {
    render(<TaiXeFilters totalCount={12} />);

    expect(screen.getByText("12 tài xế")).toBeInTheDocument();
  });

  it("gõ từ khóa cập nhật search và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useTaiXeFiltersStore.setState({ page: 3 });
    render(<TaiXeFilters totalCount={5} />);

    await user.type(screen.getByLabelText("Tìm kiếm"), "Nguyễn");

    expect(useTaiXeFiltersStore.getState().search).toBe("Nguyễn");
    expect(useTaiXeFiltersStore.getState().page).toBe(1);
  });

  it("chọn trạng thái ánh xạ đúng giá trị enum backend (LOCKED)", async () => {
    const user = userEvent.setup();
    render(<TaiXeFilters totalCount={5} />);

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "Bị khóa" }));

    expect(useTaiXeFiltersStore.getState().trangThai).toBe("LOCKED");
  });

  it("nút 'Đặt lại' xóa bộ lọc", async () => {
    const user = userEvent.setup();
    useTaiXeFiltersStore.setState({ search: "abc", trangThai: "LOCKED", page: 2 });
    render(<TaiXeFilters totalCount={0} />);

    await user.click(screen.getByRole("button", { name: /Đặt lại/ }));

    const state = useTaiXeFiltersStore.getState();
    expect(state.search).toBe("");
    expect(state.trangThai).toBe("");
    expect(state.page).toBe(1);
  });
});
