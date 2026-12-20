import { describe, expect, it } from "vitest";

import { pageIndexes } from "../table";

describe("pageIndexes — biên bổ sung", () => {
  it("pageCount âm/rỗng trả dãy rỗng (không crash)", () => {
    expect(pageIndexes(0, 1)).toEqual([]);
    expect(pageIndexes(-3, 1)).toEqual([]);
  });

  it("biên 6 → liệt kê đủ; 7 → rút gọn kèm gap", () => {
    expect(pageIndexes(6, 3)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(pageIndexes(7, 1)).toEqual([1, 2, "gap", 7]);
  });

  it("page ở giữa tạo 2 gap đối xứng", () => {
    expect(pageIndexes(20, 10)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
  });

  it("page = 0 (ngoài dải) → hai đầu + gap", () => {
    expect(pageIndexes(10, 0)).toEqual([1, "gap", 10]);
  });

  it("page âm ngoài dải vẫn hợp lệ", () => {
    expect(pageIndexes(10, -5)).toEqual([1, "gap", 10]);
  });

  it("page = NaN không crash và không sinh NaN", () => {
    const result = pageIndexes(10, Number.NaN);
    expect(result).toEqual([1, "gap", 10]);
    expect(result.some((item) => typeof item === "number" && Number.isNaN(item))).toBe(
      false,
    );
  });

  it("pageCount = NaN trả dãy rỗng thay vì crash", () => {
    expect(pageIndexes(Number.NaN, 1)).toEqual([]);
  });

  it("kết quả luôn tăng dần, không trùng, bắt đầu 1 và kết thúc pageCount", () => {
    const numbers = pageIndexes(50, 25).filter(
      (item): item is number => item !== "gap",
    );
    expect(numbers[0]).toBe(1);
    expect(numbers[numbers.length - 1]).toBe(50);
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    expect(numbers).toEqual([...new Set(numbers)]);
  });
});
