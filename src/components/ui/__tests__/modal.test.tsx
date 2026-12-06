import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Modal } from "../modal";

describe("Modal — UI hộp thoại quản trị", () => {
  it("không render khi open=false", () => {
    render(
      <Modal open={false} onClose={() => {}} title="T">
        Nội dung
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("render tiêu đề, nội dung, footer và khoá cuộn nền", () => {
    const { rerender } = render(
      <Modal
        open
        onClose={() => {}}
        title="Cấu hình ghế"
        footer={<button type="button">Lưu</button>}
      >
        Nội dung
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Cấu hình ghế");
    expect(dialog).toHaveTextContent("Nội dung");
    expect(screen.getByRole("button", { name: "Lưu" })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <Modal open={false} onClose={() => {}} title="Cấu hình ghế">
        Nội dung
      </Modal>,
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("đóng bằng nút X, nút phủ và Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="T">
        Nội dung
      </Modal>,
    );

    await user.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Đóng hộp thoại" }));
    expect(onClose).toHaveBeenCalledTimes(2);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("modal lồng nhau: Escape chỉ đóng modal trên cùng", async () => {
    const user = userEvent.setup();
    const closeOuter = vi.fn();
    const closeInner = vi.fn();

    render(
      <>
        <Modal open onClose={closeOuter} title="Ngoài">
          Ngoài
        </Modal>
        <Modal open onClose={closeInner} title="Trong">
          Trong
        </Modal>
      </>,
    );

    await user.keyboard("{Escape}");
    expect(closeInner).toHaveBeenCalledTimes(1);
    expect(closeOuter).not.toHaveBeenCalled();
  });
});