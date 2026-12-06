import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePopoverPosition } from "../use-popover-position";

function rect(partial: Partial<DOMRect>): DOMRect {
  return {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    toJSON: () => ({}),
    ...partial,
  } as DOMRect;
}

function anchorWith(r: Partial<DOMRect>) {
  const el = document.createElement("button");
  el.getBoundingClientRect = () => rect(r);
  return { current: el };
}

describe("usePopoverPosition — định vị panel nổi", () => {
  it("chưa mở → null; mở → tính vị trí bên dưới anchor", () => {
    const anchor = anchorWith({ left: 100, top: 100, bottom: 140, width: 200 });
    const { result, rerender } = renderHook(
      ({ open }) => usePopoverPosition(open, anchor, 200, 300),
      { initialProps: { open: false } },
    );

    expect(result.current).toBeNull();

    rerender({ open: true });
    expect(result.current).toEqual({
      left: 100,
      width: 200,
      top: 146,
      maxHeight: 300,
    });
  });

  it("không đủ chỗ dưới → lật lên trên (dùng bottom)", () => {
    const anchor = anchorWith({ left: 100, top: 700, bottom: 740, width: 200 });
    const { result } = renderHook(() =>
      usePopoverPosition(true, anchor, 200, 300),
    );

    expect(result.current).toEqual({
      left: 100,
      width: 200,
      bottom: 74,
      maxHeight: 300,
    });
    expect(result.current?.top).toBeUndefined();
  });

  it("kẹp width theo viewport và left trong lề 12px", () => {
    const anchor = anchorWith({ left: 500, top: 100, bottom: 140, width: 2000 });
    const { result } = renderHook(() =>
      usePopoverPosition(true, anchor, 200, 300),
    );

    expect(result.current?.width).toBe(1000);
    expect(result.current?.left).toBe(12);
  });

  it("anchor null → không có vị trí (trả null)", () => {
    const anchor = { current: null };
    const { result } = renderHook(() =>
      usePopoverPosition(true, anchor, 200, 300),
    );

    expect(result.current).toBeNull();
  });
});
