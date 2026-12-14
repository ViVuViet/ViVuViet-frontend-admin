import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TuyenDuongErrorState } from "../tuyen-duong-error-state";

describe("TuyenDuongErrorState — lỗi tải danh sách tuyến", () => {
  it("hiển thị thông điệp lỗi và gọi onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <TuyenDuongErrorState
        message="Không kết nối được"
        retrying={false}
        onRetry={onRetry}
      />,
    );

    expect(screen.getByText("Không kết nối được")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thử lại/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("đang tải lại khóa nút", () => {
    render(<TuyenDuongErrorState message="Lỗi" retrying onRetry={() => {}} />);
    expect(screen.getByRole("button", { name: /Đang tải/ })).toBeDisabled();
  });
});
