import { describe, expect, it } from "vitest";

import {
  CONTROL_BASE,
  CONTROL_INVALID,
  PANEL_CLASS,
  PANEL_SHELL,
  cx,
} from "../utils";

describe("cx — ghép class có điều kiện", () => {
  it("nối các class truthy bằng khoảng trắng", () => {
    expect(cx("a", "b", "c")).toBe("a b c");
  });

  it("loại bỏ false/null/undefined/rỗng", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });

  it("tất cả falsy → chuỗi rỗng", () => {
    expect(cx(false, null, undefined)).toBe("");
    expect(cx()).toBe("");
  });
});

describe("hằng class dùng chung", () => {
  it("CONTROL_BASE chứa các token cốt lõi", () => {
    expect(CONTROL_BASE).toContain("h-12");
    expect(CONTROL_BASE).toContain("disabled:cursor-not-allowed");
  });

  it("CONTROL_INVALID dùng biến thể ! để ghi đè", () => {
    expect(CONTROL_INVALID).toContain("border-[#fca5a5]!");
    expect(CONTROL_INVALID).toContain("bg-[#fff8f8]!");
  });

  it("PANEL_CLASS = PANEL_SHELL + padding", () => {
    expect(PANEL_CLASS).toBe(`${PANEL_SHELL} p-1.5`);
  });
});
