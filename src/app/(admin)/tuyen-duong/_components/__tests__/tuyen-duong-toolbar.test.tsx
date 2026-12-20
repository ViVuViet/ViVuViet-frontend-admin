import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useTuyenDuongFiltersStore } from "@/global-states/tuyen-duong-filters-store";

import { TuyenDuongToolbar } from "../tuyen-duong-toolbar";

function resetStore() {
  useTuyenDuongFiltersStore.setState({ search: "", trangThai: "", page: 1 });
}

describe("TuyenDuongToolbar — lọc danh sách tuyến", () => {
  beforeEach(resetStore);

  it("hiển thị nội dung đếm truyền vào qua role=status", () => {
    render(<TuyenDuongToolbar countText="Có 8 tuyến" />);
    expect(screen.getByRole("status")).toHaveTextContent("Có 8 tuyến");
  });

  it("gõ từ khóa cập nhật search và đưa về trang 1", async () => {
    const user = userEvent.setup();
    useTuyenDuongFiltersStore.setState({ page: 4 });
    render(<TuyenDuongToolbar countText="x" />);

    await user.type(screen.getByLabelText("Tìm kiếm"), "HN-VINH");

    expect(useTuyenDuongFiltersStore.getState().search).toBe("HN-VINH");
    expect(useTuyenDuongFiltersStore.getState().page).toBe(1);
  });

  it("chọn trạng thái 'Tạm dừng' lưu giá trị paused", async () => {
    const user = userEvent.setup();
    render(<TuyenDuongToolbar countText="x" />);

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "Tạm dừng" }));

    expect(useTuyenDuongFiltersStore.getState().trangThai).toBe("paused");
  });

  it("nút 'Đặt lại bộ lọc' xóa bộ lọc", async () => {
    const user = userEvent.setup();
    useTuyenDuongFiltersStore.setState({ search: "abc", trangThai: "active" });
    render(<TuyenDuongToolbar countText="x" />);

    await user.click(screen.getByRole("button", { name: /Đặt lại bộ lọc/ }));

    expect(useTuyenDuongFiltersStore.getState().search).toBe("");
    expect(useTuyenDuongFiltersStore.getState().trangThai).toBe("");
  });
});
