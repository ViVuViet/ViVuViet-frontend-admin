import { useRef } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_PLACEHOLDER,
  MONTH_SHORT,
  WEEKDAYS,
  formatDisplay,
  pad,
  useDatePicker,
  type DatePickerPrecision,
} from "../use-date-picker";

function setup(
  value: string,
  onChange: (value: string) => void = () => {},
  extra: { min?: string; max?: string; precision?: DatePickerPrecision } = {},
) {
  return renderHook(() =>
    useDatePicker({
      ref: useRef<HTMLButtonElement>(null),
      id: "d",
      value,
      onChange,
      precision: extra.precision ?? "day",
      min: extra.min,
      max: extra.max,
    }),
  );
}

describe("hằng số hiển thị lịch", () => {
  it("WEEKDAYS bắt đầu thứ Hai, MONTH_SHORT đủ 12 tháng", () => {
    expect(WEEKDAYS[0]).toBe("T2");
    expect(WEEKDAYS[6]).toBe("CN");
    expect(MONTH_SHORT).toHaveLength(12);
    expect(MONTH_SHORT[0]).toBe("Th1");
  });

  it("pad thêm 0 đứng trước", () => {
    expect(pad(5)).toBe("05");
    expect(pad(12)).toBe("12");
  });

  it("DEFAULT_PLACEHOLDER theo độ chính xác", () => {
    expect(DEFAULT_PLACEHOLDER.day).toBe("Chọn ngày");
    expect(DEFAULT_PLACEHOLDER.month).toBe("Chọn tháng");
    expect(DEFAULT_PLACEHOLDER.year).toBe("Chọn năm");
  });
});

describe("formatDisplay", () => {
  it("null → chuỗi rỗng", () => {
    expect(formatDisplay(null)).toBe("");
  });

  it("chỉ năm / năm-tháng / đủ ngày", () => {
    expect(formatDisplay({ year: 2026, month: null, day: null })).toBe("2026");
    expect(formatDisplay({ year: 2026, month: 4, day: null })).toBe("05/2026");
    expect(formatDisplay({ year: 2026, month: 4, day: 9 })).toBe("09/05/2026");
  });
});

describe("useDatePicker — parse và dựng lưới lịch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T09:00:00+07:00"));
  });
  afterEach(() => vi.useRealTimers());

  it("parse value ISO ngày đầy đủ", () => {
    const { result } = setup("2026-01-15");
    expect(result.current.parsed).toEqual({ year: 2026, month: 0, day: 15 });
    expect(result.current.todayISO).toBe("2026-01-15");
    expect(result.current.title).toBe("Tháng 1, 2026");
  });

  it("lưới luôn 42 ô và bắt đầu từ thứ Hai của tuần chứa ngày 1", () => {
    const { result } = setup("2026-01-15");
    expect(result.current.days).toHaveLength(42);
    /* 01/01/2026 là thứ Năm → lưới lùi 3 ngày về 29/12/2025. */
    expect(result.current.days[0].iso).toBe("2025-12-29");
    expect(result.current.days[0].inMonth).toBe(false);
    const inMonth = result.current.days.filter((d) => d.inMonth);
    expect(inMonth[0].iso).toBe("2026-01-01");
    expect(inMonth[inMonth.length - 1].iso).toBe("2026-01-31");
  });

  it("value sai định dạng → parsed null nhưng không crash", () => {
    const { result } = setup("abc");
    expect(result.current.parsed).toBeNull();
    expect(result.current.days).toHaveLength(42);
  });

  it("ngày không tồn tại (31/02) bị từ chối ở tầng parse", () => {
    const { result } = setup("2026-02-31");
    expect(result.current.parsed).toBeNull();
  });

  it("precision 'month' → panelView tháng, hiển thị mm/yyyy", () => {
    const { result } = setup("2026-01", () => {}, { precision: "month" });
    expect(result.current.parsed).toEqual({ year: 2026, month: 0, day: null });
    expect(result.current.panelView).toBe("months");
    expect(formatDisplay(result.current.parsed)).toBe("01/2026");
    expect(result.current.todayValue).toBe("2026-01");
  });

  it("precision 'year' → panelView năm, hiển thị yyyy", () => {
    const { result } = setup("2026", () => {}, { precision: "year" });
    expect(result.current.panelView).toBe("years");
    expect(result.current.todayValue).toBe("2026");
  });

  it("isDisabled tôn trọng min/max ở độ chính xác ngày", () => {
    const { result } = setup("2026-01-15", () => {}, {
      min: "2026-01-10",
      max: "2026-01-20",
    });
    expect(result.current.isDisabled("2026-01-09")).toBe(true);
    expect(result.current.isDisabled("2026-01-10")).toBe(false);
    expect(result.current.isDisabled("2026-01-20")).toBe(false);
    expect(result.current.isDisabled("2026-01-21")).toBe(true);
  });

  it("chọn năm ở precision 'year' phát onChange và đóng", () => {
    const onChange = vi.fn();
    const { result } = setup("2026", onChange, { precision: "year" });
    act(() => result.current.selectYear(2027));
    expect(onChange).toHaveBeenCalledWith("2027");
  });

  it("goPrev ở panel ngày lùi về tháng trước", () => {
    const { result } = setup("2026-01-15");
    act(() => result.current.goPrev());
    expect(result.current.title).toBe("Tháng 12, 2025");
  });

  it("Escape trong lưới đóng panel và chặn mặc định", () => {
    const { result } = setup("2026-01-15");
    act(() => result.current.setOpen(true));

    const event = {
      key: "Escape",
      preventDefault: vi.fn(),
    } as unknown as React.KeyboardEvent<HTMLDivElement>;
    act(() => result.current.handleGridKeyDown(event));

    expect(event.preventDefault).toHaveBeenCalled();
    expect(result.current.open).toBe(false);
  });

  it("years là cửa sổ 12 năm chứa năm đang xem", () => {
    const { result } = setup("2026-01-15");
    expect(result.current.years).toHaveLength(12);
    expect(result.current.years).toContain(2026);
    expect(result.current.years[0]).toBe(2016);
  });
});
