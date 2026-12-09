import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useKhachHangFiltersStore } from "@/global-states/khach-hang-filters-store";

import type { KhachHang } from "../../_data/customers";
import { KhachHangTable } from "../khach-hang-table";

function makeKhachHang(overrides: Partial<KhachHang> = {}): KhachHang {
  return {
    id: "kh-1",
    ten: "Trần Thị B",
    soDienThoai: "0987654321",
    email: "b@x.com",
    datGanNhat: "10/01/2026",
    ngayTaoTaiKhoan: "01/12/2025",
    veDaDat: 3,
    tongChiTieu: 750000,
    lichSuVe: [],
    ...overrides,
  };
}

function resetStore() {
  useKhachHangFiltersStore.setState({
    search: "",
    page: 1,
    sortKey: null,
    sortDir: "asc",
  });
}

function renderTable(props: Partial<Parameters<typeof KhachHangTable>[0]> = {}) {
  const onOpenDetail = props.onOpenDetail ?? vi.fn();
  return {
    onOpenDetail,
    ...render(
      <KhachHangTable
        rows={[makeKhachHang()]}
        totalCount={1}
        rangeStart={1}
        rangeEnd={1}
        page={1}
        pageCount={1}
        {...props}
        onOpenDetail={onOpenDetail}
      />,
    ),
  };
}

describe("KhachHangTable — bảng tài khoản khách hàng", () => {
  beforeEach(resetStore);

  it("hiển thị tên, SĐT và tách email thành hai dòng", () => {
    renderTable();

    expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
    expect(screen.getByText("0987654321")).toBeInTheDocument();
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(screen.getByText("@x.com")).toBeInTheDocument();
  });

  it("email rỗng hiển thị dấu gạch dài thay vì dòng trống", () => {
    renderTable({ rows: [makeKhachHang({ email: "" })] });

    expect(screen.getByRole("cell", { name: "—" })).toBeInTheDocument();
  });

  it("không còn cột 'Trạng thái' tài khoản (backend không cung cấp — BUG-ADM-07)", () => {
    renderTable();

    expect(
      screen.queryByRole("columnheader", { name: "Trạng thái" }),
    ).not.toBeInTheDocument();
  });

  it("bấm vào nút 'Chi tiết' mở chi tiết đúng một lần (không nhân đôi qua click dòng)", async () => {
    const user = userEvent.setup();
    const khach = makeKhachHang();
    const { onOpenDetail } = renderTable({ rows: [khach] });

    await user.click(screen.getByRole("button", { name: /Chi tiết/ }));

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
    expect(onOpenDetail).toHaveBeenCalledWith(khach);
  });

  it("bấm hàng cũng mở chi tiết", async () => {
    const user = userEvent.setup();
    const khach = makeKhachHang();
    const { onOpenDetail } = renderTable({ rows: [khach] });

    await user.click(screen.getByText("0987654321"));

    expect(onOpenDetail).toHaveBeenCalledWith(khach);
  });

  it("bấm tiêu đề 'Khách hàng' sắp xếp tăng rồi đảo chiều giảm", async () => {
    const user = userEvent.setup();
    renderTable();

    const header = screen.getByRole("columnheader", { name: /Khách hàng/ });
    await user.click(within(header).getByRole("button"));

    expect(useKhachHangFiltersStore.getState().sortKey).toBe("ten");
    expect(header).toHaveAttribute("aria-sort", "ascending");

    await user.click(within(header).getByRole("button"));
    expect(useKhachHangFiltersStore.getState().sortDir).toBe("desc");
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("phân trang: khóa 'trang trước' ở trang đầu và 'trang sau' ở trang cuối", () => {
    renderTable({ page: 1, pageCount: 3, rangeStart: 1, rangeEnd: 5 });

    expect(screen.getByRole("button", { name: "Trang trước" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Trang sau" })).toBeEnabled();
    expect(
      screen.getByText("Hiển thị 1–5 của 1 khách hàng"),
    ).toBeInTheDocument();
  });

  it("bấm số trang cập nhật page trong store", async () => {
    const user = userEvent.setup();
    renderTable({ page: 1, pageCount: 3, rangeStart: 1, rangeEnd: 5 });

    await user.click(screen.getByRole("button", { name: "2" }));

    expect(useKhachHangFiltersStore.getState().page).toBe(2);
  });
});
