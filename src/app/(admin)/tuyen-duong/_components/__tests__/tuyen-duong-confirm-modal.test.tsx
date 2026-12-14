import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { TuyenDuong } from "../../_data/tuyen-duong";
import { TuyenDuongConfirmModal } from "../tuyen-duong-confirm-modal";

const ROUTE: TuyenDuong = {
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
};

function renderModal(
  props: Partial<Parameters<typeof TuyenDuongConfirmModal>[0]> = {},
) {
  const onClose = props.onClose ?? vi.fn();
  const onConfirm = props.onConfirm ?? vi.fn();
  return {
    onClose,
    onConfirm,
    ...render(
      <TuyenDuongConfirmModal
        target={ROUTE}
        {...props}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    ),
  };
}

describe("TuyenDuongConfirmModal — xác nhận ngừng tuyến", () => {
  it("không render khi chưa có tuyến mục tiêu", () => {
    renderModal({ target: null });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị các dữ kiện của tuyến", () => {
    renderModal();

    expect(screen.getByText(/HN-VINH · Hà Nội → Vinh/)).toBeInTheDocument();
    expect(screen.getByText("320 km · 6h")).toBeInTheDocument();
    expect(screen.getByText("250.000đ")).toBeInTheDocument();
    expect(screen.getByText("8 chuyến")).toBeInTheDocument();
  });

  it("bấm 'Ngừng tuyến' gọi onConfirm", async () => {
    const user = userEvent.setup();
    const { onConfirm } = renderModal();

    await user.click(screen.getByRole("button", { name: "Ngừng tuyến" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("bấm 'Giữ tuyến' gọi onClose", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByRole("button", { name: "Giữ tuyến" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("đang xử lý khóa cả hai nút và đổi nhãn", () => {
    renderModal({ busy: true });

    expect(screen.getByRole("button", { name: "Giữ tuyến" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Đang xử lý…" })).toBeDisabled();
  });
});
