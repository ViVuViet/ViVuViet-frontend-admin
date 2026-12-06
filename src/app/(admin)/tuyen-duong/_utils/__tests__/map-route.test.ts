import { describe, expect, it } from "vitest";

import { makeRoute } from "@/test/fixtures/routes";
import { mapRoute, mapRoutes } from "../map-route";

describe("mapRoute — RouteResponse → view-model tuyến", () => {
  it("map đủ trường và suy trạng thái active từ status", () => {
    expect(mapRoute(makeRoute())).toEqual({
      id: "route-1",
      code: "HN-VINH",
      from: "Hà Nội",
      to: "Vinh",
      km: 320,
      min: 360,
      price: 250000,
      active: true,
      trips: 8,
      updated: "10/01/2026",
    });
  });

  it("status INACTIVE → active false", () => {
    expect(mapRoute(makeRoute({ status: "INACTIVE" })).active).toBe(false);
  });

  it("updatedAt ISO lệch ngày do giờ: dịch theo giờ địa phương (+07)", () => {
    /* 22:00Z ngày 10/01 = 05:00 ngày 11/01 giờ VN → hiển thị 11/01/2026. */
    expect(
      mapRoute(makeRoute({ updatedAt: "2026-01-10T22:00:00Z" })).updated,
    ).toBe("11/01/2026");
  });

  it("updatedAt không parse được → giữ nguyên chuỗi thô", () => {
    expect(mapRoute(makeRoute({ updatedAt: "abc" })).updated).toBe("abc");
    expect(mapRoute(makeRoute({ updatedAt: "" })).updated).toBe("");
  });

  it("mapRoutes map từng phần tử, danh sách rỗng → rỗng", () => {
    expect(mapRoutes([])).toEqual([]);
    expect(mapRoutes([makeRoute(), makeRoute({ id: "r2" })])).toHaveLength(2);
  });
});
