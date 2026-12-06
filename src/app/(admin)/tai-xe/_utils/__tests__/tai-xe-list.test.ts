import { describe, expect, it } from "vitest";

import { TAI_XE_PAGE_SIZE, computePageCount } from "../tai-xe-list";

describe("computePageCount — tổng số trang tài xế", () => {
  it("luôn tối thiểu 1 trang kể cả 0 phần tử", () => {
    expect(computePageCount(0)).toBe(1);
    expect(computePageCount(1)).toBe(1);
  });

  it("làm tròn lên theo kích thước trang mặc định (8)", () => {
    expect(TAI_XE_PAGE_SIZE).toBe(8);
    expect(computePageCount(8)).toBe(1);
    expect(computePageCount(9)).toBe(2);
    expect(computePageCount(16)).toBe(2);
    expect(computePageCount(17)).toBe(3);
  });

  it("nhận kích thước trang tùy chọn", () => {
    expect(computePageCount(10, 5)).toBe(2);
    expect(computePageCount(11, 5)).toBe(3);
  });

  it("tổng âm vẫn trả tối thiểu 1 trang (không crash)", () => {
    expect(computePageCount(-5)).toBe(1);
  });

  it.fails(
    "BUG-ADM-03: kích thước trang 0 phải không trả về Infinity",
    () => {
      expect(computePageCount(10, 0)).toBe(1);
    },
  );
});
