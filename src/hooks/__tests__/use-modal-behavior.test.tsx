import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  useBodyScrollLock,
  useEscapeClose,
  useModalBehavior,
} from "../use-modal-behavior";

function escapeEvent() {
  return new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
}

describe("useEscapeClose — chỉ modal trên cùng phản hồi Escape", () => {
  it("Escape chỉ đóng modal mở sau cùng", () => {
    const onClose1 = vi.fn();
    const onClose2 = vi.fn();
    const h1 = renderHook(() => useEscapeClose(true, onClose1));
    const h2 = renderHook(() => useEscapeClose(true, onClose2));

    window.dispatchEvent(escapeEvent());
    expect(onClose2).toHaveBeenCalledTimes(1);
    expect(onClose1).not.toHaveBeenCalled();

    h2.unmount();
    window.dispatchEvent(escapeEvent());
    expect(onClose1).toHaveBeenCalledTimes(1);

    h1.unmount();
  });

  it("bỏ qua khi sự kiện đã bị preventDefault (Select con đã xử lý)", () => {
    const onClose = vi.fn();
    renderHook(() => useEscapeClose(true, onClose));

    const event = escapeEvent();
    event.preventDefault();
    window.dispatchEvent(event);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("không gắn listener khi active = false", () => {
    const onClose = vi.fn();
    renderHook(() => useEscapeClose(false, onClose));
    window.dispatchEvent(escapeEvent());
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("useBodyScrollLock — khóa scroll theo bộ đếm", () => {
  it("khóa khi mở và khôi phục khi đóng", () => {
    const { unmount } = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("chỉ khôi phục khi modal CUỐI cùng đóng (không phụ thuộc thứ tự)", () => {
    const a = renderHook(() => useBodyScrollLock(true));
    const b = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");

    a.unmount();
    expect(document.body.style.overflow).toBe("hidden");

    b.unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("active = false không đụng tới overflow", () => {
    renderHook(() => useBodyScrollLock(false));
    expect(document.body.style.overflow).toBe("");
  });
});

describe("useModalBehavior — gộp Escape + khóa scroll", () => {
  it("vừa khóa scroll vừa đóng khi Escape", () => {
    const onClose = vi.fn();
    renderHook(() => useModalBehavior(true, onClose));
    expect(document.body.style.overflow).toBe("hidden");

    window.dispatchEvent(escapeEvent());
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
