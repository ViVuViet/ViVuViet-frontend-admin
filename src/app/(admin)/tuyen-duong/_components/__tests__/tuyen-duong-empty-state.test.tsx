import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTuyenDuongFiltersStore } from "@/global-states/tuyen-duong-filters-store";

import { TuyenDuongEmptyState } from "../tuyen-duong-empty-state";

describe("TuyenDuongEmptyState — trạng thái rỗng", () => {
  beforeEach(() =>
    useTuyenDuongFiltersStore.setState({ search: "", trangThai: "", page: 1 }),
  );

  it("variant no-routes hiển thị CTA thêm tuyến", async () => {
    const user = userEvent.setup();
    const onAddRoute = vi.fn();
    render(
      <TuyenDuongEmptyState variant="no-routes" onAddRoute={onAddRoute} />,
    );

    expect(screen.getByText("Hãng chưa có tuyến nào")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thêm tuyến/ }));
    expect(onAddRoute).toHaveBeenCalledTimes(1);
  });

  it("variant no-match đặt lại bộ lọc trong store", async () => {
    const user = userEvent.setup();
    useTuyenDuongFiltersStore.setState({ search: "khong-co", page: 3 });
    render(<TuyenDuongEmptyState variant="no-match" onAddRoute={() => {}} />);

    expect(screen.getByText("Không tìm thấy tuyến phù hợp")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Đặt lại bộ lọc" }));

    expect(useTuyenDuongFiltersStore.getState().search).toBe("");
    expect(useTuyenDuongFiltersStore.getState().page).toBe(1);
  });
});
