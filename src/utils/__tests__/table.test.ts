import { describe, expect, it } from "vitest";

import { pageIndexes } from "../table";

describe("pageIndexes — dãy số trang phân trang", () => {
  it("liệt kê đủ khi tổng số trang ≤ 6 (kể cả 0 và 1)", () => {
    expect(pageIndexes(0, 1)).toEqual([]);
    expect(pageIndexes(1, 1)).toEqual([1]);
    expect(pageIndexes(6, 3)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("chèn gap đúng vị trí khi > 6 trang", () => {
    expect(pageIndexes(7, 1)).toEqual([1, 2, "gap", 7]);
    expect(pageIndexes(10, 5)).toEqual([1, "gap", 4, 5, 6, "gap", 10]);
    expect(pageIndexes(10, 10)).toEqual([1, "gap", 9, 10]);
    expect(pageIndexes(10, 7)).toEqual([1, "gap", 6, 7, 8, "gap", 10]);
  });

  it("không trùng trang, tăng dần và luôn có trang đầu/cuối", () => {
    const result = pageIndexes(20, 10).filter(
      (item): item is number => item !== "gap",
    );
    expect(result).toEqual([...new Set(result)]);
    expect(result[0]).toBe(1);
    expect(result[result.length - 1]).toBe(20);
  });

  it("page ngoài dải vẫn tạo dãy hợp lệ (không crash)", () => {
    expect(pageIndexes(10, 0)).toEqual([1, "gap", 10]);
    expect(pageIndexes(10, 99)).toEqual([1, "gap", 10]);
  });
});