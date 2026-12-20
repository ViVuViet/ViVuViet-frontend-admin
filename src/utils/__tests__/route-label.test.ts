import { describe, expect, it } from "vitest";

import { routeLabel, routeLabelWithStation } from "../route-label";

describe("routeLabel — nhãn tuyến suy ra từ 2 khu vực", () => {
  it("ghép điểm đi → điểm đến", () => {
    expect(routeLabel("Hà Nội", "Vinh")).toBe("Hà Nội → Vinh");
  });

  it("chỉ còn một vế khi một đầu rỗng", () => {
    expect(routeLabel("", "Vinh")).toBe("Vinh");
    expect(routeLabel("Hà Nội", "")).toBe("Hà Nội");
  });

  it("trả chuỗi rỗng khi cả hai đầu rỗng", () => {
    expect(routeLabel("", "")).toBe("");
  });

  it("thêm tiền tố bến xe cho cả hai đầu", () => {
    expect(routeLabelWithStation("Hà Nội", "Vinh")).toBe(
      "BX Hà Nội → BX Vinh",
    );
    expect(routeLabelWithStation("", "Vinh")).toBe("BX Vinh");
    expect(routeLabelWithStation("", "")).toBe("");
  });
});