import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useXeFiltersStore } from "@/global-states/xe-filters-store";

import { XeEmptyState } from "../xe-empty-state";

describe("XeEmptyState — trạng thái rỗng", () => {
  beforeEach(() =>
    useXeFiltersStore.setState({
      search: "",
      soCho: null,
      trangThai: "",
      page: 1,
      sortKey: null,
      sortDir: "asc",
    }),
  );

  it("variant no-vehicles hiển thị CTA thêm xe", async () => {
    const user = userEvent.setup();
    const onAddVehicle = vi.fn();
    render(<XeEmptyState variant="no-vehicles" onAddVehicle={onAddVehicle} />);

    expect(screen.getByText("Hãng chưa có xe nào")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thêm xe/ }));
    expect(onAddVehicle).toHaveBeenCalledTimes(1);
  });

  it("variant no-match đặt lại bộ lọc", async () => {
    const user = userEvent.setup();
    useXeFiltersStore.setState({ search: "khong-co", soCho: 29, page: 2 });
    render(<XeEmptyState variant="no-match" onAddVehicle={() => {}} />);

    expect(screen.getByText("Không có xe nào khớp bộ lọc")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Xóa lọc" }));

    expect(useXeFiltersStore.getState().search).toBe("");
    expect(useXeFiltersStore.getState().soCho).toBeNull();
  });
});
