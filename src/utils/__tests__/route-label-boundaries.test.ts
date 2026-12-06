import { describe, expect, it } from "vitest";

import { routeLabel, routeLabelWithStation } from "../route-label";

describe("routeLabel — biên bổ sung", () => {
  it("chỉ bỏ chuỗi RỖNG, chuỗi khoảng trắng vẫn được giữ (filter(Boolean))", () => {
    expect(routeLabel("", "Vinh")).toBe("Vinh");
    /* `filter(Boolean)` chỉ loại chuỗi rỗng; khoảng trắng được giữ rồi ghép " → ". */
    expect(routeLabel("   ", "Vinh")).toBe("    → Vinh");
  });

  it("giữ nguyên unicode/tiếng Việt ở cả hai vế", () => {
    expect(routeLabel("Đà Nẵng", "Phan Rang–Tháp Chàm")).toBe(
      "Đà Nẵng → Phan Rang–Tháp Chàm",
    );
  });

  it("không escape ký tự HTML (an toàn ở tầng React render)", () => {
    expect(routeLabel("<script>", "Vinh")).toBe("<script> → Vinh");
  });

  it("tên rất dài vẫn ghép bình thường", () => {
    const long = "x".repeat(500);
    expect(routeLabel(long, "Vinh")).toBe(`${long} → Vinh`);
  });

  it("undefined/null (dữ liệu xấu) → không crash, coi như rỗng", () => {
    expect(routeLabel(undefined as unknown as string, "Vinh")).toBe("Vinh");
    expect(routeLabel("Hà Nội", null as unknown as string)).toBe("Hà Nội");
    expect(
      routeLabel(null as unknown as string, undefined as unknown as string),
    ).toBe("");
  });
});

describe("routeLabelWithStation — biên bổ sung", () => {
  it("thêm tiền tố BX cho cả hai vế; bỏ vế rỗng", () => {
    expect(routeLabelWithStation("Hà Nội", "Vinh")).toBe(
      "BX Hà Nội → BX Vinh",
    );
    expect(routeLabelWithStation("Hà Nội", "")).toBe("BX Hà Nội");
    expect(routeLabelWithStation("", "Vinh")).toBe("BX Vinh");
  });

  it("cả hai vế rỗng → chuỗi rỗng (không có BX trơ)", () => {
    expect(routeLabelWithStation("", "")).toBe("");
  });
});
