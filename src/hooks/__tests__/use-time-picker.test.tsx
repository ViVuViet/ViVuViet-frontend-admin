import { useRef } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HOURS, useTimePicker } from "../use-time-picker";

/* Mẫu phút mặc định (module không export hằng này nên khai báo lại theo hợp đồng). */
const MINUTES_LIST = [
  "00",
  "05",
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
];

function setup(value: string, id?: string) {
  return renderHook(() =>
    useTimePicker({ ref: useRef<HTMLButtonElement>(null), id, value }),
  );
}

describe("useTimePicker — tách giờ/phút và danh sách chọn", () => {
  it("HOURS đủ 24 giờ", () => {
    expect(HOURS).toHaveLength(24);
    expect(HOURS[0]).toBe("00");
    expect(HOURS[23]).toBe("23");
  });

  it("tách value '08:30' thành hour/minute và options phút mặc định", () => {
    const { result } = setup("08:30");
    expect(result.current.hour).toBe("08");
    expect(result.current.minute).toBe("30");
    expect(result.current.minuteOptions).toEqual(MINUTES_LIST);
  });

  it("value rỗng → hour/minute rỗng, options mặc định", () => {
    const { result } = setup("");
    expect(result.current.hour).toBe("");
    expect(result.current.minute).toBe("");
    expect(result.current.minuteOptions).toEqual(MINUTES_LIST);
  });

  it("phút lạ (không bội 5) được chèn đúng vị trí sắp xếp", () => {
    const { result } = setup("08:37");
    expect(result.current.minute).toBe("37");
    expect(result.current.minuteOptions).toHaveLength(MINUTES_LIST.length + 1);
    expect(result.current.minuteOptions).toContain("37");
    expect(result.current.minuteOptions).toEqual(
      [...MINUTES_LIST, "37"].sort(),
    );
  });

  it("paneldId theo id, hoặc undefined khi không có id", () => {
    expect(setup("08:00", "gio").result.current.panelId).toBe("gio-panel");
    expect(setup("08:00").result.current.panelId).toBeUndefined();
  });

  it("mounted = true ở client và open mặc định false, setOpen đổi được", () => {
    const { result } = setup("08:00");
    expect(result.current.mounted).toBe(true);
    expect(result.current.open).toBe(false);

    act(() => result.current.setOpen(true));
    expect(result.current.open).toBe(true);
  });
});
