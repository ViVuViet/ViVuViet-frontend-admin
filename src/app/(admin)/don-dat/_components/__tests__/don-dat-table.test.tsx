import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { DonDatRow } from "../../_utils/map-booking";
import { DonDatTable } from "../don-dat-table";

function makeRow(overrides: Partial<DonDatRow> = {}): DonDatRow {
  return {
    id: "bk-1",
    ma: "BK-1001",
    khach: "Trần Thị B",
    sdt: "0987654321",
    chuyen: "VC-1001",
    tuyen: "Hà Nội - Vinh",
    khoiHanh: "15/01 · 08:00",
    soVe: 2,
    ghe: "A01, A02",
    tien: 500000,
    currency: "VND",
    trangThai: "BOOKED",
    passengerTripStatus: "WAITING_PICKUP",
    holdExpiresAt: null,
    ...overrides,
  };
}

function renderTable(props: Partial<Parameters<typeof DonDatTable>[0]> = {}) {
  const onDetail = props.onDetail ?? vi.fn();
  const onCancel = props.onCancel ?? vi.fn();
  return {
    onDetail,
    onCancel,
    ...render(
      <DonDatTable
        rows={[makeRow()]}
        totalCount={1}
        rangeStart={1}
        rangeEnd={1}
        pageCount={1}
        page={1}
        {...props}
        onDetail={onDetail}
        onCancel={onCancel}
      />,
    ),
  };
}

describe("DonDatTable — bảng danh sách đơn đặt", () => {
  it("hiển thị mã đơn, khách hàng, số vé và tổng tiền", () => {
    renderTable();

    expect(screen.getByText("BK-1001")).toBeInTheDocument();
    expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
    expect(screen.getByText("2 vé")).toBeInTheDocument();
    expect(screen.getByText("500.000đ")).toBeInTheDocument();
  });

  it("đơn HOLDING hiển thị hạn giữ chỗ", () => {
    renderTable({
      rows: [
        makeRow({
          trangThai: "HOLDING",
          holdExpiresAt: "2026-01-15T07:00:00+07:00",
        }),
      ],
    });

    expect(screen.getByText(/Giữ đến/)).toBeInTheDocument();
  });

  it("đơn đã hoàn thành khóa nút Hủy", () => {
    renderTable({ rows: [makeRow({ trangThai: "COMPLETED" })] });
    expect(screen.getByRole("button", { name: /Hủy/ })).toBeDisabled();
  });

  it("đơn có thể hủy thì nút Hủy bật và gọi onCancel", async () => {
    const user = userEvent.setup();
    const row = makeRow({ trangThai: "BOOKED" });
    const { onCancel } = renderTable({ rows: [row] });

    const button = screen.getByRole("button", { name: /Hủy/ });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onCancel).toHaveBeenCalledWith(row);
  });

  it("bấm 'Xem' gọi onDetail", async () => {
    const user = userEvent.setup();
    const row = makeRow();
    const { onDetail } = renderTable({ rows: [row] });

    await user.click(screen.getByRole("button", { name: /Xem/ }));
    expect(onDetail).toHaveBeenCalledWith(row);
  });

  it("chỉ hiện phân trang khi nhiều hơn một trang", () => {
    const { rerender } = renderTable({ pageCount: 1 });
    expect(screen.queryByRole("button", { name: "Trang sau" })).toBeNull();

    rerender(
      <DonDatTable
        rows={[makeRow()]}
        totalCount={25}
        rangeStart={1}
        rangeEnd={10}
        pageCount={3}
        page={2}
        onDetail={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Trang trước" })).toBeEnabled();
    expect(screen.getByText("Hiển thị 1–10 của 25 đơn")).toBeInTheDocument();
  });
});
