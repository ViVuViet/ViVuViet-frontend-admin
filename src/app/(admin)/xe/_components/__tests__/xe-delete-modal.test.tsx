import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { Xe } from "../../_data/vehicles";
import { XeDeleteModal } from "../xe-delete-modal";

const XE: Xe = {
  id: "xe-1",
  bienSo: "29B-12345",
  loaiXe: "Ford Transit",
  soCho: 16,
  hasSeatLayout: false,
  trangThai: "Đang hoạt động",
};

describe("XeDeleteModal — xác nhận xóa xe", () => {
  it("không render khi chưa chọn xe", () => {
    render(
      <XeDeleteModal target={null} onClose={() => {}} onConfirm={() => {}} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị biển số xe cần xóa", () => {
    render(<XeDeleteModal target={XE} onClose={() => {}} onConfirm={() => {}} />);

    expect(screen.getByText("29B-12345")).toBeInTheDocument();
    expect(screen.getByText(/Ngưng sử dụng/)).toBeInTheDocument();
  });

  it("bấm 'Xóa xe' gọi onConfirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<XeDeleteModal target={XE} onClose={() => {}} onConfirm={onConfirm} />);

    await user.click(screen.getByRole("button", { name: /Xóa xe/ }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("bấm 'Giữ xe' gọi onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<XeDeleteModal target={XE} onClose={onClose} onConfirm={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Giữ xe" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("đang xóa thì khóa nút và đổi nhãn (BUG-ADM-09)", () => {
    render(
      <XeDeleteModal
        target={XE}
        deleting
        onClose={() => {}}
        onConfirm={() => {}}
      />,
    );

    const button = screen.getByRole("button", { name: /Đang xóa/ });
    expect(button).toBeDisabled();
    expect(screen.getByRole("button", { name: "Giữ xe" })).toBeDisabled();
  });
});
