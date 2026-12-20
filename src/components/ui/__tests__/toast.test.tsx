import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Toast } from "../toast";

describe("Toast — thông báo tạm thời", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("không render khi toast null", () => {
    const { container } = render(<Toast toast={null} onDone={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("hiển thị thông điệp trong vùng role=status", () => {
    render(
      <Toast
        toast={{ message: "Đã lưu sơ đồ ghế", type: "success" }}
        onDone={() => {}}
      />,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Đã lưu sơ đồ ghế");
    expect(status).toHaveAttribute("aria-live", "polite");
  });

  it("tự gọi onDone sau 3.2 giây và dọn timer khi unmount", () => {
    const onDone = vi.fn();
    const { unmount } = render(
      <Toast toast={{ message: "Lỗi", type: "error" }} onDone={onDone} />,
    );

    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(onDone).toHaveBeenCalledTimes(1);

    unmount();
    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("đổi toast đặt lại thời gian tự đóng", () => {
    const onDone = vi.fn();
    const { rerender } = render(
      <Toast toast={{ message: "A", type: "info" }} onDone={onDone} />,
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    rerender(
      <Toast toast={{ message: "B", type: "info" }} onDone={onDone} />,
    );
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onDone).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});