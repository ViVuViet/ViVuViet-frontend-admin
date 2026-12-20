import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ToastData } from "@/components/ui/toast";
import { useToastLifecycle } from "../use-toast-lifecycle";

const TOAST: ToastData = { message: "Đã lưu", type: "success" };

describe("useToastLifecycle — tự đóng toast sau 3200ms", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("toast null → không hẹn giờ, không gọi callback", () => {
    const onDone = vi.fn();
    renderHook(({ toast }) => useToastLifecycle(toast, onDone), {
      initialProps: { toast: null as ToastData | null },
    });

    act(() => vi.advanceTimersByTime(5000));
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toast xuất hiện → gọi callback đúng sau 3200ms", () => {
    const onDone = vi.fn();
    const { rerender } = renderHook(
      ({ toast }) => useToastLifecycle(toast, onDone),
      { initialProps: { toast: null as ToastData | null } },
    );

    rerender({ toast: TOAST });
    act(() => vi.advanceTimersByTime(3199));
    expect(onDone).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("luôn gọi callback MỚI NHẤT dù prop đổi sau khi hẹn giờ", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(
      ({ onDone }) => useToastLifecycle(TOAST, onDone),
      { initialProps: { onDone: first } },
    );

    rerender({ onDone: second });
    act(() => vi.advanceTimersByTime(3200));

    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("gỡ hẹn giờ khi unmount (không gọi sau khi unmount)", () => {
    const onDone = vi.fn();
    const { unmount } = renderHook(() => useToastLifecycle(TOAST, onDone));
    unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(onDone).not.toHaveBeenCalled();
  });
});
