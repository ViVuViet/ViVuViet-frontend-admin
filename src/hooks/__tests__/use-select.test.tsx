import { useRef } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSelect, type SelectOption } from "../use-select";

const OPTIONS: SelectOption[] = [
  { value: "a", label: "A" },
  { value: "b", label: "B", disabled: true },
  { value: "c", label: "C" },
];

function setup(
  value = "",
  onChange: (value: string) => void = () => {},
  options: SelectOption[] = OPTIONS,
  disabled = false,
) {
  return renderHook(() =>
    useSelect({
      ref: useRef<HTMLButtonElement>(null),
      id: "s",
      value,
      onChange,
      options,
      disabled,
    }),
  );
}

function key(k: string) {
  return { key: k, preventDefault: vi.fn() } as unknown as React.KeyboardEvent<HTMLButtonElement>;
}

describe("useSelect — chọn tùy chọn", () => {
  it("trạng thái mở/đóng và active index ban đầu", () => {
    const { result } = setup();
    expect(result.current.baseId).toBe("s");
    expect(result.current.open).toBe(false);
    expect(result.current.activeIndex).toBe(0);
    expect(result.current.mounted).toBe(true);
    expect(result.current.selected).toBeNull();
  });

  it("openList đặt active vào tùy chọn đang chọn nếu không disabled", () => {
    const { result } = setup("c");
    expect(result.current.selected?.label).toBe("C");
    act(() => result.current.openList());
    expect(result.current.open).toBe(true);
    expect(result.current.activeIndex).toBe(2);
  });

  it("tùy chọn đang chọn bị disabled → active về tùy chọn đầu bật được", () => {
    const { result } = setup("b");
    act(() => result.current.openList());
    expect(result.current.activeIndex).toBe(0);
  });

  it("disabled → openList không mở", () => {
    const { result } = setup("", () => {}, OPTIONS, true);
    act(() => result.current.openList());
    expect(result.current.open).toBe(false);
  });

  it("ArrowDown khi đóng mở danh sách; khi mở nhảy qua tùy chọn bị khóa", () => {
    const { result } = setup();
    act(() => result.current.handleKeyDown(key("ArrowDown")));
    expect(result.current.open).toBe(true);
    expect(result.current.activeIndex).toBe(0);

    act(() => result.current.handleKeyDown(key("ArrowDown")));
    expect(result.current.activeIndex).toBe(2);
  });

  it("ArrowUp vòng từ đầu về cuối (bỏ qua disabled)", () => {
    const { result } = setup();
    act(() => result.current.openList());
    act(() => result.current.handleKeyDown(key("ArrowUp")));
    expect(result.current.activeIndex).toBe(2);
  });

  it("Home/End nhảy tới tùy chọn bật được đầu/cuối", () => {
    const { result } = setup();
    act(() => result.current.openList());
    act(() => result.current.handleKeyDown(key("End")));
    expect(result.current.activeIndex).toBe(2);
    act(() => result.current.handleKeyDown(key("Home")));
    expect(result.current.activeIndex).toBe(0);
  });

  it("Enter khi mở chọn tùy chọn active rồi đóng", () => {
    const onChange = vi.fn();
    const { result } = setup("", onChange);
    act(() => result.current.openList());
    act(() => result.current.handleKeyDown(key("ArrowDown")));
    act(() => result.current.handleKeyDown(key("Enter")));

    expect(onChange).toHaveBeenCalledWith("c");
    expect(result.current.open).toBe(false);
  });

  it("choose trên tùy chọn disabled không phát onChange", () => {
    const onChange = vi.fn();
    const { result } = setup("", onChange);
    act(() => result.current.choose(OPTIONS[1]));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Escape khi mở đóng danh sách và chặn mặc định", () => {
    const { result } = setup();
    act(() => result.current.openList());
    const event = key("Escape");
    act(() => result.current.handleKeyDown(event));
    expect(result.current.open).toBe(false);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it("Tab khi mở chỉ đóng, không xử lý thêm", () => {
    const { result } = setup();
    act(() => result.current.openList());
    act(() => result.current.handleKeyDown(key("Tab")));
    expect(result.current.open).toBe(false);
  });

  it("danh sách rỗng: moveActive không đổi activeIndex", () => {
    const { result } = setup("", () => {}, []);
    act(() => result.current.handleKeyDown(key("ArrowDown")));
    expect(result.current.open).toBe(true);
    act(() => result.current.handleKeyDown(key("ArrowDown")));
    expect(result.current.activeIndex).toBe(0);
  });
});
