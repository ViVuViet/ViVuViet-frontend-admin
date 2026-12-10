import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useXeFiltersStore } from "@/global-states/xe-filters-store";

import type { Xe } from "../../_data/vehicles";
import { XeTable } from "../xe-table";

function makeXe(overrides: Partial<Xe> = {}): Xe {
  return {
    id: "xe-1",
    bienSo: "29B-12345",
    loaiXe: "Ford Transit",
    soCho: 16,
    hasSeatLayout: false,
    trangThai: "Đang hoạt động",
    ...overrides,
  };
}

function renderTable(props: Partial<Parameters<typeof XeTable>[0]> = {}) {
  const onEdit = props.onEdit ?? vi.fn();
  const onDelete = props.onDelete ?? vi.fn();
  const onSeat = props.onSeat ?? vi.fn();
  const onDocs = props.onDocs ?? vi.fn();
  return {
    onEdit,
    onDelete,
    onSeat,
    onDocs,
    ...render(
      <XeTable
        rows={[makeXe()]}
        totalCount={1}
        rangeStart={1}
        rangeEnd={1}
        pageCount={1}
        page={1}
        {...props}
        onEdit={onEdit}
        onDelete={onDelete}
        onSeat={onSeat}
        onDocs={onDocs}
      />,
    ),
  };
}

describe("XeTable — bảng danh sách xe", () => {
  beforeEach(() =>
    useXeFiltersStore.setState({ sortKey: null, sortDir: "asc", page: 1 }),
  );

  it("hiển thị biển số, mẫu xe, sức chứa và trạng thái", () => {
    renderTable();

    expect(screen.getByText("29B-12345")).toBeInTheDocument();
    expect(screen.getByText("Ford Transit")).toBeInTheDocument();
    expect(screen.getByText("16 chỗ")).toBeInTheDocument();
    expect(screen.getByText("Đang hoạt động")).toBeInTheDocument();
  });

  it("xe ngưng sử dụng khóa nút 'Sơ đồ ghế'", () => {
    renderTable({ rows: [makeXe({ trangThai: "Ngưng sử dụng" })] });

    expect(screen.getByRole("button", { name: /Sơ đồ ghế/ })).toBeDisabled();
  });

  it("bấm các nút thao tác gọi đúng handler", async () => {
    const user = userEvent.setup();
    const xe = makeXe();
    const { onEdit, onSeat, onDocs, onDelete } = renderTable({ rows: [xe] });

    await user.click(screen.getByRole("button", { name: /Sửa/ }));
    await user.click(screen.getByRole("button", { name: /Sơ đồ ghế/ }));
    await user.click(screen.getByRole("button", { name: /Giấy tờ/ }));
    await user.click(screen.getByRole("button", { name: /Xóa/ }));

    expect(onEdit).toHaveBeenCalledWith(xe);
    expect(onSeat).toHaveBeenCalledWith(xe);
    expect(onDocs).toHaveBeenCalledWith(xe);
    expect(onDelete).toHaveBeenCalledWith(xe);
  });

  it("bấm tiêu đề 'Xe' sắp xếp tăng rồi đảo chiều", async () => {
    const user = userEvent.setup();
    renderTable();

    const header = screen.getByRole("columnheader", { name: /Xe/ });
    await user.click(within(header).getByRole("button"));

    expect(useXeFiltersStore.getState().sortKey).toBe("bienSo");
    expect(header).toHaveAttribute("aria-sort", "ascending");

    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("chỉ hiện phân trang khi nhiều hơn một trang", () => {
    const { rerender } = renderTable({ pageCount: 1 });
    expect(screen.queryByRole("button", { name: "Trang sau" })).toBeNull();

    rerender(
      <XeTable
        rows={[makeXe()]}
        totalCount={12}
        rangeStart={1}
        rangeEnd={6}
        pageCount={2}
        page={1}
        onEdit={() => {}}
        onDelete={() => {}}
        onSeat={() => {}}
        onDocs={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Trang sau" })).toBeEnabled();
    expect(screen.getByText("Hiển thị 1–6 của 12 xe")).toBeInTheDocument();
  });
});
