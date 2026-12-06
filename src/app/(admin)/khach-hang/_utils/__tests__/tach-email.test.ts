import { describe, expect, it } from "vitest";

import { tachEmail } from "../tach-email";

describe("tachEmail — tách email thành 2 dòng để hiển thị", () => {
  it("tách đúng local và domain của email thường", () => {
    expect(tachEmail("khachhang@gmail.com")).toEqual({
      local: "khachhang",
      domain: "gmail.com",
    });
  });

  it("tách ở dấu @ CUỐI CÙNG khi có nhiều @", () => {
    expect(tachEmail("a@b@c.com")).toEqual({ local: "a@b", domain: "c.com" });
  });

  it("chuỗi rỗng trả local rỗng, domain rỗng", () => {
    expect(tachEmail("")).toEqual({ local: "", domain: "" });
  });

  it("không có @ → toàn bộ chuỗi là local, domain rỗng", () => {
    expect(tachEmail("khongcodau")).toEqual({
      local: "khongcodau",
      domain: "",
    });
  });

  it("chuỗi bắt đầu bằng @ giữ nguyên ở local (không vỡ)", () => {
    expect(tachEmail("@gmail.com")).toEqual({
      local: "@gmail.com",
      domain: "",
    });
  });

  it("email kết thúc bằng @ trả domain rỗng", () => {
    expect(tachEmail("khach@")).toEqual({ local: "khach", domain: "" });
  });

  it("giữ nguyên unicode/khoảng trắng trong local (không trim)", () => {
    expect(tachEmail("  nguyễn văn a@x.com")).toEqual({
      local: "  nguyễn văn a",
      domain: "x.com",
    });
  });
});
