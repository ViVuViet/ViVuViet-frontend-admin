import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { KhachHang } from "../../_data/customers";
import { KhachHangDetailModal } from "../khach-hang-detail-modal";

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

describe("KhachHangDetailModal — chi tiết khách hàng", () => {
  it("hiển thị thông tin cơ bản và tổng chi tiêu định dạng VND", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang()}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("Số điện thoại")).toBeInTheDocument();
    expect(screen.getByText("0987654321")).toBeInTheDocument();
    expect(screen.getByText("750.000 ₫")).toBeInTheDocument();
  });

  it("ngày tạo tài khoản null hiển thị dấu gạch dài", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang({ ngayTaoTaiKhoan: null })}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("Ngày tạo tài khoản")).toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("chưa có vé thì hiển thị thông báo trống", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang({ lichSuVe: [] })}
        onClose={() => {}}
      />,
    );

    expect(
      screen.getByText("Chưa có vé nào được ghi nhận cho tài khoản này."),
    ).toBeInTheDocument();
  });

  it("đang tải lịch sử vé thì hiển thị trạng thái tải", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang()}
        ticketsLoading
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("Đang tải lịch sử vé...")).toBeInTheDocument();
  });

  it("hiển thị danh sách vé kèm ghế và trạng thái đã thu tiền", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang({
          lichSuVe: [
            {
              maVe: "TK-1",
              tuyen: "Hà Nội - Vinh",
              thoiGian: "15/01 · 08:00",
              daThuTien: true,
              ghe: "A01",
              trangThai: "Hoàn thành",
            },
          ],
        })}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("TK-1")).toBeInTheDocument();
    expect(screen.getByText("Ghế A01")).toBeInTheDocument();
    expect(screen.getByText(/đã thu tiền/)).toBeInTheDocument();
  });

  it("tài khoản chưa có ngày tạo vẫn hiển thị tiêu đề và số đơn đã đặt", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang({ ngayTaoTaiKhoan: null })}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText(/3 đơn đã đặt/)).toBeInTheDocument();
  });

  it("liên kết 'Xem tất cả đơn đặt' mang đúng customerId trên query", () => {
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang({ id: "kh-9" })}
        onClose={() => {}}
      />,
    );

    expect(screen.getByRole("link", { name: /Xem tất cả đơn đặt/ })).toHaveAttribute(
      "href",
      "/don-dat?customerId=kh-9",
    );
  });

  it("bấm nút đóng gọi onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <KhachHangDetailModal
        khachHang={makeKhachHang()}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
