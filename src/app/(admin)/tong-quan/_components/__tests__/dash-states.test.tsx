import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ApiError } from "@/api/types";

import { DashStates } from "../dash-states";

describe("DashStates — trạng thái lỗi dashboard", () => {
  it("không có lỗi thì hiển thị thông điệp mặc định", () => {
    render(<DashStates error={null} onReload={() => {}} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Không kết nối được tới máy chủ dữ liệu.",
    );
  });

  it("có lỗi thì hiển thị thông điệp backend kèm mã HTTP", () => {
    render(
      <DashStates
        error={{ message: "Sai định dạng dữ liệu", status: 500 } as ApiError}
        onReload={() => {}}
      />,
    );

    expect(
      screen.getByText("Sai định dạng dữ liệu (HTTP 500)"),
    ).toBeInTheDocument();
  });

  it("bấm 'Thử lại' gọi onReload", async () => {
    const user = userEvent.setup();
    const onReload = vi.fn();
    render(<DashStates error={null} onReload={onReload} />);

    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it("có liên kết báo cáo sự cố trỏ về màn chuyến", () => {
    render(<DashStates error={null} onReload={() => {}} />);

    expect(screen.getByRole("link", { name: "Báo cáo sự cố" })).toHaveAttribute(
      "href",
      "/chuyen",
    );
  });
});
