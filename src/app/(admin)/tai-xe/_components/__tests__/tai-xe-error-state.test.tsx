import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TaiXeErrorState } from "../tai-xe-error-state";

describe("TaiXeErrorState — lỗi tải danh sách tài xế", () => {
  it("hiển thị thông điệp lỗi và gọi onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <TaiXeErrorState message="Backend sập" retrying={false} onRetry={onRetry} />,
    );

    expect(screen.getByText("Backend sập")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thử lại/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("đang tải lại khóa nút và đổi nhãn", () => {
    render(<TaiXeErrorState message="Lỗi" retrying onRetry={() => {}} />);

    expect(screen.getByRole("button", { name: /Đang tải/ })).toBeDisabled();
  });
});
