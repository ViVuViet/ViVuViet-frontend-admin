import { describe, expect, it, vi } from "vitest";

import {
  getItem,
  getJSON,
  removeItem,
  setItem,
  setJSON,
} from "@/config/storage";

describe("storage — helper localStorage an toàn", () => {
  it("setItem/getItem/removeItem vòng tròn cơ bản", () => {
    setItem("k", "v");
    expect(getItem("k")).toBe("v");
    removeItem("k");
    expect(getItem("k")).toBeNull();
  });

  it("getItem key thiếu → null", () => {
    expect(getItem("khong-ton-tai")).toBeNull();
  });

  it("getJSON đọc object hợp lệ; chuỗi JSON hỏng → null", () => {
    setJSON("obj", { a: 1, b: [2, 3] });
    expect(getJSON("obj")).toEqual({ a: 1, b: [2, 3] });

    setItem("bad", "{khong-phai-json");
    expect(getJSON("bad")).toBeNull();

    expect(getJSON("thieu")).toBeNull();
  });

  it("setJSON không ném khi giá trị không JSON-hóa được (vòng lặp)", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => setJSON("circular", circular)).not.toThrow();
    /* JSON.stringify lỗi → setItem không được gọi → key vẫn rỗng. */
    expect(getItem("circular")).toBeNull();
  });

  it("setItem nuốt lỗi khi storage ném (chế độ riêng tư/quota)", () => {
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    expect(() => setItem("k", "v")).not.toThrow();
    spy.mockRestore();
  });

  it("getItem trả null khi storage ném", () => {
    const spy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    expect(getItem("k")).toBeNull();
    expect(getJSON("k")).toBeNull();
    spy.mockRestore();
  });

  it("removeItem nuốt lỗi khi storage ném", () => {
    const spy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    expect(() => removeItem("k")).not.toThrow();
    spy.mockRestore();
  });
});
