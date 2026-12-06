import { describe, expect, it } from "vitest";

import { makeRoute } from "@/test/fixtures/routes";
import {
  EMPTY_TUYEN_DUONG_FORM,
  type TuyenDuongFormState,
  toTuyenDuongFormState,
  validateTuyenDuongForm,
} from "../tuyen-duong-form";
import { mapRoute } from "../map-route";

function form(overrides: Partial<TuyenDuongFormState> = {}): TuyenDuongFormState {
  return {
    code: "HN-VINH",
    originAreaId: "area-hn",
    destinationAreaId: "area-vinh",
    km: "320",
    min: "360",
    price: "250000",
    ...overrides,
  };
}

describe("validateTuyenDuongForm", () => {
  it("chuẩn hoá mã tuyến và trả values", () => {
    const result = validateTuyenDuongForm(form({ code: "  hn-vinh " }), []);
    expect(result.values).toEqual({
      code: "HN-VINH",
      originAreaId: "area-hn",
      destinationAreaId: "area-vinh",
      km: 320,
      min: 360,
      price: 250000,
    });
  });

  it("bắt buộc mã/điểm đi/điểm đến và chặn trùng mã", () => {
    expect(validateTuyenDuongForm(form({ code: "" }), []).invalid.code).toBe(
      true,
    );
    expect(
      validateTuyenDuongForm(form({ originAreaId: "" }), []).invalid.origin,
    ).toBe(true);
    expect(
      validateTuyenDuongForm(form({ destinationAreaId: "" }), []).invalid
        .destination,
    ).toBe(true);

    const duplicate = validateTuyenDuongForm(
      form({ code: "hn-vinh" }),
      [makeRoute()],
    );
    expect(duplicate.invalid.code).toBe(true);
    expect(duplicate.errors[0]).toContain("đã tồn tại");

    const editingSelf = validateTuyenDuongForm(form(), [makeRoute()], "route-1");
    expect(editingSelf.values).not.toBeNull();
  });

  it("điểm đến phải khác điểm đi; mã tối đa 50 ký tự", () => {
    expect(
      validateTuyenDuongForm(
        form({ destinationAreaId: "area-hn" }),
        [],
      ).invalid.destination,
    ).toBe(true);
    expect(
      validateTuyenDuongForm(form({ code: "X".repeat(51) }), []).invalid.code,
    ).toBe(true);
  });

  it("khoảng cách/thời lượng phải > 0; giá không âm", () => {
    for (const km of ["", "0", "-1"]) {
      expect(validateTuyenDuongForm(form({ km }), []).invalid.km).toBe(true);
    }
    for (const min of ["", "0", "-1"]) {
      expect(validateTuyenDuongForm(form({ min }), []).invalid.min).toBe(true);
    }
    expect(
      validateTuyenDuongForm(form({ price: "-1" }), []).invalid.price,
    ).toBe(true);
    expect(validateTuyenDuongForm(form({ price: "0" }), []).values).not.toBeNull();
  });

  it.fails(
    "BUG-ADM-02: khoảng cách/thời lượng/giá không phải số phải bị từ chối",
    () => {
      expect(validateTuyenDuongForm(form({ km: "abc" }), []).invalid.km).toBe(
        true,
      );
      expect(validateTuyenDuongForm(form({ min: "abc" }), []).invalid.min).toBe(
        true,
      );
      expect(
        validateTuyenDuongForm(form({ price: "abc" }), []).invalid.price,
      ).toBe(true);
    },
  );

  it("form trống báo đủ lỗi bắt buộc", () => {
    const result = validateTuyenDuongForm(EMPTY_TUYEN_DUONG_FORM, []);
    expect(result.values).toBeNull();
    expect(result.errors.length).toBeGreaterThanOrEqual(5);
  });
});

describe("toTuyenDuongFormState / mapRoute", () => {
  it("đổ dữ liệu route vào form dạng chuỗi", () => {
    expect(toTuyenDuongFormState(makeRoute())).toEqual({
      code: "HN-VINH",
      originAreaId: "area-hn",
      destinationAreaId: "area-vinh",
      km: "320",
      min: "360",
      price: "250000",
    });
  });

  it("mapRoute dùng tên khu vực, không dùng name trong DB", () => {
    expect(mapRoute(makeRoute())).toMatchObject({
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

  it("mapRoute giữ nguyên updatedAt nếu không parse được", () => {
    expect(mapRoute(makeRoute({ updatedAt: "abc" })).updated).toBe("abc");
  });
});