import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useXeFiltersStore } from "@/global-states/xe-filters-store";

import { XeFilters } from "../xe-filters";

function resetStore() {
  useXeFiltersStore.setState({
    search: "",
    soCho: null,
    trangThai: "",
    page: 1,
    sortKey: null,
    sortDir: "asc",
  });
}

const SO_CHO_OPTIONS = [16, 29];

describe("XeFilters — bộ lọc danh sách xe", () => {
  beforeEach(resetStore);

  it("hiển thị số xe khớp trên tổng số", () => {
    render(
      <XeFilters filteredCount={4} totalCount={10} soChoOptions={SO_CHO_OPTIONS} />,
    );
    expect(screen.getByText("Hiển thị 4/10 xe")).toBeInTheDocument();
  });

  it("gõ từ khóa cập nhật search và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useXeFiltersStore.setState({ page: 3 });
    render(
      <XeFilters filteredCount={0} totalCount={0} soChoOptions={SO_CHO_OPTIONS} />,
    );

    await user.type(screen.getByLabelText("Tìm kiếm"), "29B");

    expect(useXeFiltersStore.getState().search).toBe("29B");
    expect(useXeFiltersStore.getState().page).toBe(1);
  });

  it("chọn sức chứa lưu số vào store", async () => {
    const user = userEvent.setup();
    render(
      <XeFilters filteredCount={0} totalCount={0} soChoOptions={SO_CHO_OPTIONS} />,
    );

    await user.click(screen.getAllByRole("combobox")[0]);
    await user.click(await screen.findByRole("option", { name: "29 chỗ" }));

    expect(useXeFiltersStore.getState().soCho).toBe(29);
  });

  it("chọn tình trạng lưu giá trị vào store", async () => {
    const user = userEvent.setup();
    render(
      <XeFilters filteredCount={0} totalCount={0} soChoOptions={SO_CHO_OPTIONS} />,
    );

    await user.click(screen.getAllByRole("combobox")[1]);
    await user.click(await screen.findByRole("option", { name: "Đang bảo trì" }));

    expect(useXeFiltersStore.getState().trangThai).toBe("Đang bảo trì");
  });

  it("nút 'Xóa lọc' đặt lại toàn bộ bộ lọc", async () => {
    const user = userEvent.setup();
    useXeFiltersStore.setState({ search: "x", soCho: 29, trangThai: "Đang bảo trì" });
    render(
      <XeFilters filteredCount={0} totalCount={0} soChoOptions={SO_CHO_OPTIONS} />,
    );

    await user.click(screen.getByRole("button", { name: /Xóa lọc/ }));

    const state = useXeFiltersStore.getState();
    expect(state.search).toBe("");
    expect(state.soCho).toBeNull();
    expect(state.trangThai).toBe("");
  });
});
