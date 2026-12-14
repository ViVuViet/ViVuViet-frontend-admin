import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { TaiXe } from "../../_utils/tai-xe";
import { TaiXeConfirmBody } from "../tai-xe-confirm-body";

const TAI_XE: TaiXe = {
  id: "tx-1",
  ten: "Nguyễn Văn Tài",
  soDienThoai: "0912345678",
  email: "tai@x.com",
  gplx: "0123 4567 8901",
  gplxRaw: "012345678901",
  hangGplx: "D1",
  hanGplx: "2099-12-31",
  trips30Days: 12,
  trangThai: "active",
  statusNote: "",
  ngayTao: "01/01/2026",
};

function renderConfirm(
  props: Partial<Parameters<typeof TaiXeConfirmBody>[0]> = {},
) {
  const onConfirm = props.onConfirm ?? vi.fn();
  const onClose = props.onClose ?? vi.fn();
  return {
    onConfirm,
    onClose,
    ...render(
      <TaiXeConfirmBody
        mode="lock"
        taiXe={TAI_XE}
        saving={false}
        {...props}
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    ),
  };
}

describe("TaiXeConfirmBody — hộp xác nhận khóa/mở khóa/đặt lại mật khẩu", () => {
  it("mode null render rỗng", () => {
    const { container } = renderConfirm({ mode: null });
    expect(container).toBeEmptyDOMElement();
  });

  it("mode lock hiển thị mô tả và nhãn lý do khóa", () => {
    renderConfirm({ mode: "lock" });

    expect(screen.getByText(/không thể được phân công chuyến mới/)).toBeInTheDocument();
    expect(screen.getByText("Lý do khóa (không bắt buộc)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Khóa tài khoản" })).toBeInTheDocument();
  });

  it("mode unlock hiển thị nút 'Mở khóa'", () => {
    renderConfirm({ mode: "unlock" });
    expect(screen.getByRole("button", { name: "Mở khóa" })).toBeInTheDocument();
  });

  it("mode reset hiển thị nút 'Đặt lại mật khẩu'", () => {
    renderConfirm({ mode: "reset" });
    expect(
      screen.getByRole("button", { name: /Đặt lại mật khẩu/ }),
    ).toBeInTheDocument();
  });

  it("gõ ghi chú rồi xác nhận trả về đúng nội dung", async () => {
    const user = userEvent.setup();
    const { onConfirm } = renderConfirm({ mode: "lock" });

    await user.type(
      screen.getByLabelText("Lý do khóa (không bắt buộc)"),
      "Nghỉ việc",
    );
    await user.click(screen.getByRole("button", { name: "Khóa tài khoản" }));

    expect(onConfirm).toHaveBeenCalledWith("Nghỉ việc");
  });

  it("đang lưu thì khóa cả hai nút", () => {
    renderConfirm({ saving: true });

    expect(screen.getByRole("button", { name: "Hủy" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Khóa tài khoản" })).toBeDisabled();
  });

  it("nút 'Hủy' gọi onClose", async () => {
    const user = userEvent.setup();
    const { onClose } = renderConfirm();

    await user.click(screen.getByRole("button", { name: "Hủy" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
