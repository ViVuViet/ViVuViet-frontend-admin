import { describe, expect, it } from "vitest";

import type { Xe } from "../../_data/vehicles";
import {
  EMPTY_XE_FORM,
  toXeFormState,
  validateXeForm,
} from "../xe-form";

function vehicle(overrides: Partial<Xe> = {}): Xe {
  return {
    id: "vehicle-1",
    bienSo: "29B-12345",
    loaiXe: "Ford Transit",
    soCho: 16,
    seatLayoutId: null,
    trangThai: "Đang hoạt động",
    ...overrides,
  };
}

describe("validateXeForm", () => {
  it("báo thiếu biển số/loại xe và sức chứa không hợp lệ", () => {
    const result = validateXeForm(EMPTY_XE_FORM, []);
    expect(result.values).toBeNull();
    expect(result.errors).toEqual([
      "Nhập biển số xe.",
      "Nhập loại xe.",
      "Sức chứa phải từ 1 đến 50 chỗ.",
    ]);
    expect(result.invalid).toEqual({
      bienSo: true,
      loaiXe: true,
      soCho: true,
    });
  });

  it("phát hiện biển số trùng không phân biệt hoa thường/khoảng trắng", () => {
    const result = validateXeForm(
      { ...EMPTY_XE_FORM, bienSo: " 29b-12345 ", loaiXe: "X", soCho: "16" },
      [vehicle()],
    );
    expect(result.invalid.bienSo).toBe(true);
    expect(result.errors[0]).toContain("đã tồn tại");
  });

  it("bỏ qua chính xe đang sửa khi kiểm tra trùng", () => {
    const result = validateXeForm(
      { bienSo: "29B-12345", loaiXe: "Ford", soCho: "16", trangThai: "Đang bảo trì" },
      [vehicle()],
      "vehicle-1",
    );
    expect(result.values).toEqual({
      bienSo: "29B-12345",
      loaiXe: "Ford",
      soCho: 16,
      trangThai: "Đang bảo trì",
    });
  });

  it("chấp nhận biên sức chứa 1 và 50, từ chối 0/51/không phải số", () => {
    for (const soCho of ["1", "50"]) {
      expect(
        validateXeForm(
          { ...EMPTY_XE_FORM, bienSo: "A", loaiXe: "B", soCho },
          [],
        ).values,
      ).not.toBeNull();
    }

    for (const soCho of ["0", "51", "abc"]) {
      expect(
        validateXeForm(
          { ...EMPTY_XE_FORM, bienSo: "A", loaiXe: "B", soCho },
          [],
        ).invalid.soCho,
      ).toBe(true);
    }
  });

  it("trim biển số và loại xe trước khi trả values", () => {
    const result = validateXeForm(
      { ...EMPTY_XE_FORM, bienSo: "  29B-1 ", loaiXe: " Xe ", soCho: "16" },
      [],
    );
    expect(result.values?.bienSo).toBe("29B-1");
    expect(result.values?.loaiXe).toBe("Xe");
  });

  it.fails(
    "BUG-ADM-01: sức chứa phải là số nguyên (không nhận 1.5 chỗ)",
    () => {
      const result = validateXeForm(
        { ...EMPTY_XE_FORM, bienSo: "A", loaiXe: "B", soCho: "1.5" },
        [],
      );
      expect(result.invalid.soCho).toBe(true);
      expect(result.values).toBeNull();
    },
  );

  it("toXeFormState chuyển sức chứa sang chuỗi cho input", () => {
    expect(toXeFormState(vehicle())).toEqual({
      bienSo: "29B-12345",
      loaiXe: "Ford Transit",
      soCho: "16",
      trangThai: "Đang hoạt động",
    });
  });
});