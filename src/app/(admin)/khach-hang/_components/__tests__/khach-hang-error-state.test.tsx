import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { KhachHangErrorState } from "../khach-hang-error-state";

describe("KhachHangErrorState — lỗi tải danh sách khách hàng", () => {
  it("hiển thị thông điệp lỗi và gọi onRetry khi bấm thử lại", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <KhachHangErrorState
        message="Mất kết nối máy chủ"
        retrying={false}
        onRetry={onRetry}
      />,
    );

    expect(screen.getByText("Mất kết nối máy chủ")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thử lại/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("đang tải lại thì khóa nút và đổi nhãn thành 'Đang tải...'", () => {
    render(
      <KhachHangErrorState message="Lỗi" retrying onRetry={() => {}} />,
    );

    const button = screen.getByRole("button", { name: /Đang tải/ });
    expect(button).toBeDisabled();
  });
});
