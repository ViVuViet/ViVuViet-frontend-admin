import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTaiXeFiltersStore } from "@/global-states/tai-xe-filters-store";

import type { TaiXe } from "../../_utils/tai-xe";
import { TaiXeTable } from "../tai-xe-table";

const DAY = 24 * 60 * 60 * 1000;

function isoInDays(days: number): string {
  return new Date(Date.now() + days * DAY).toISOString().slice(0, 10);
}

function makeTaiXe(overrides: Partial<TaiXe> = {}): TaiXe {
  return {
    id: "tx-1",
    ten: "Nguyễn Văn Tài",
    soDienThoai: "0912345678",
    email: "tai@x.com",
    gplx: "0123 4567 8901",
    gplxRaw: "012345678901",
    hangGplx: "D1",
    hanGplx: isoInDays(200),
    trips30Days: 12,
    trangThai: "active",
    statusNote: "",
    ngayTao: "01/01/2026",
    ...overrides,
  };
}

function renderTable(props: Partial<Parameters<typeof TaiXeTable>[0]> = {}) {
  const onEdit = props.onEdit ?? vi.fn();
  const onToggleStatus = props.onToggleStatus ?? vi.fn();
  const onOpenDetail = props.onOpenDetail ?? vi.fn();
  return {
    onEdit,
    onToggleStatus,
    onOpenDetail,
    ...render(
      <TaiXeTable
        rows={[makeTaiXe()]}
        totalCount={1}
        rangeStart={1}
        rangeEnd={1}
        page={1}
        pageCount={1}
        refreshing={false}
        {...props}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
        onOpenDetail={onOpenDetail}
      />,
    ),
  };
}

describe("TaiXeTable — bảng danh sách tài xế", () => {
  beforeEach(() => useTaiXeFiltersStore.setState({ page: 1 }));

  it("hiển thị tên, SĐT và giấy phép theo hạng", () => {
    renderTable();

    expect(screen.getByText("Nguyễn Văn Tài")).toBeInTheDocument();
    expect(screen.getByText("0912345678")).toBeInTheDocument();
    expect(screen.getByText("D1 · 0123 4567 8901")).toBeInTheDocument();
  });

  it("GPLX đã quá hạn hiển thị badge 'Đã hết hạn'", () => {
    renderTable({ rows: [makeTaiXe({ hanGplx: isoInDays(-3) })] });

    expect(screen.getByText("Đã hết hạn")).toBeInTheDocument();
  });

  it("GPLX sắp hết hạn (còn ≤ 45 ngày) hiển thị badge 'Sắp hết hạn'", () => {
    renderTable({ rows: [makeTaiXe({ hanGplx: isoInDays(10) })] });

    expect(screen.getByText("Sắp hết hạn")).toBeInTheDocument();
  });

  it("tài xế bị khóa hiển thị nhãn trạng thái và nút 'Mở khóa'", () => {
    renderTable({ rows: [makeTaiXe({ trangThai: "locked" })] });

    expect(screen.getByRole("cell", { name: /Bị khóa/ })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mở khóa" }),
    ).toBeInTheDocument();
  });

  it("nút 'Sửa' trong dòng chỉ kích hoạt onEdit, không mở chi tiết", async () => {
    const user = userEvent.setup();
    const taiXe = makeTaiXe();
    const { onEdit, onOpenDetail } = renderTable({ rows: [taiXe] });

    await user.click(screen.getByRole("button", { name: "Sửa" }));

    expect(onEdit).toHaveBeenCalledWith(taiXe);
    expect(onOpenDetail).not.toHaveBeenCalled();
  });

  it("bấm hàng mở chi tiết tài xế", async () => {
    const user = userEvent.setup();
    const taiXe = makeTaiXe();
    const { onOpenDetail } = renderTable({ rows: [taiXe] });

    await user.click(screen.getByText("0912345678"));

    expect(onOpenDetail).toHaveBeenCalledWith(taiXe);
  });

  it("khi refreshing hiển thị chú thích đang cập nhật và phân trang khóa ở biên", () => {
    renderTable({ refreshing: true, page: 1, pageCount: 3 });

    expect(screen.getByText(/đang cập nhật/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trang trước" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Trang sau" })).toBeEnabled();
  });

  it("bấm số trang cập nhật page trong store", async () => {
    const user = userEvent.setup();
    renderTable({ page: 1, pageCount: 3 });

    await user.click(screen.getByRole("button", { name: "3" }));

    expect(useTaiXeFiltersStore.getState().page).toBe(3);
  });
});
