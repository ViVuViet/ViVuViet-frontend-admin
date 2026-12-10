import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTuyenDuongFiltersStore } from "@/global-states/tuyen-duong-filters-store";

import type { TuyenDuong } from "../../_data/tuyen-duong";
import { TuyenDuongTable } from "../tuyen-duong-table";

function makeRoute(overrides: Partial<TuyenDuong> = {}): TuyenDuong {
  return {
    id: "route-1",
    code: "HN-VINH",
    from: "Hà Nội",
    to: "Vinh",
    km: 320,
    min: 360,
    price: 250000,
    active: true,
    trips: 8,
    updated: "10/01/2026",
    ...overrides,
  };
}

function renderTable(props: Partial<Parameters<typeof TuyenDuongTable>[0]> = {}) {
  const onToggle = props.onToggle ?? vi.fn();
  const onEdit = props.onEdit ?? vi.fn();
  return {
    onToggle,
    onEdit,
    ...render(
      <TuyenDuongTable
        rows={[makeRoute()]}
        page={1}
        pageCount={1}
        {...props}
        onToggle={onToggle}
        onEdit={onEdit}
      />,
    ),
  };
}

describe("TuyenDuongTable — bảng danh sách tuyến đường", () => {
  beforeEach(() => useTuyenDuongFiltersStore.setState({ page: 1 }));

  it("hiển thị điểm đi → điểm đến, quãng đường và giá vé", () => {
    renderTable();

    expect(screen.getByText("Hà Nội → Vinh")).toBeInTheDocument();
    expect(screen.getByText("320 km")).toBeInTheDocument();
    expect(screen.getByText("≈ 6h")).toBeInTheDocument();
    expect(screen.getByText("250.000đ")).toBeInTheDocument();
  });

  it("tuyến đang chạy có công tắc bật và nhãn 'Đang chạy'", () => {
    renderTable();

    const toggle = screen.getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAttribute("aria-label", "Ngừng tuyến HN-VINH");
    expect(screen.getByText("Đang chạy")).toBeInTheDocument();
  });

  it("tuyến tạm dừng có công tắc tắt, nhãn 'Tạm dừng'", () => {
    renderTable({ rows: [makeRoute({ active: false })] });

    const toggle = screen.getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveAttribute("aria-label", "Kích hoạt tuyến HN-VINH");
    expect(screen.getByText("Tạm dừng")).toBeInTheDocument();
  });

  it("bấm công tắc gọi onToggle với tuyến tương ứng", async () => {
    const user = userEvent.setup();
    const route = makeRoute();
    const { onToggle } = renderTable({ rows: [route] });

    await user.click(screen.getByRole("switch"));

    expect(onToggle).toHaveBeenCalledWith(route);
  });

  it("đang xử lý thì công tắc bị khóa (chặn double-click)", () => {
    renderTable({ toggling: true });

    expect(screen.getByRole("switch")).toBeDisabled();
  });

  it("bấm 'Sửa' gọi onEdit", async () => {
    const user = userEvent.setup();
    const route = makeRoute();
    const { onEdit } = renderTable({ rows: [route] });

    await user.click(screen.getByRole("button", { name: /Sửa/ }));
    expect(onEdit).toHaveBeenCalledWith(route);
  });

  it("phân trang khóa ở biên và bấm số trang cập nhật store", async () => {
    const user = userEvent.setup();
    renderTable({ page: 1, pageCount: 3 });

    expect(screen.getByRole("button", { name: "Trang trước" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Trang sau" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Trang 3" }));
    expect(useTuyenDuongFiltersStore.getState().page).toBe(3);
  });
});
