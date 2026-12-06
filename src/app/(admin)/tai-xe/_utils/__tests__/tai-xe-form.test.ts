import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_TAI_XE_FORM,
  type TaiXeFormState,
  validateTaiXeForm,
} from "../tai-xe-form";

function form(overrides: Partial<TaiXeFormState> = {}): TaiXeFormState {
  return {
    fullName: "Nguyễn Văn A",
    phone: "0912345678",
    email: "a@x.com",
    licenseNumber: "012345678901",
    licenseClass: "D1",
    licenseExpiresOn: "2026-12-31",
    ...overrides,
  };
}

describe("validateTaiXeForm — tạo mới", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => vi.useRealTimers());

  it("chấp nhận dữ liệu hợp lệ và chuẩn hoá SĐT/GPLX", () => {
    const result = validateTaiXeForm(
      form({ phone: "0912 345 678", licenseNumber: "0123 4567 8901" }),
    );

    expect(result.values).toEqual({
      fullName: "Nguyễn Văn A",
      phone: "0912345678",
      email: "a@x.com",
      licenseNumber: "012345678901",
      licenseClass: "D1",
      licenseExpiresOn: "2026-12-31",
    });
    expect(result.errors).toEqual([]);
  });

  it("họ tên tối thiểu 3 ký tự", () => {
    expect(validateTaiXeForm(form({ fullName: "AB" })).invalid.fullName).toBe(
      true,
    );
  });

  it("SĐT phải bắt đầu bằng 0 và có 10–11 chữ số", () => {
    for (const phone of ["1234567890", "091234567", "091234567890"]) {
      expect(validateTaiXeForm(form({ phone })).invalid.phone).toBe(true);
    }
    expect(validateTaiXeForm(form({ phone: "01234567890" })).values).not.toBeNull();
  });

  it("email bỏ trống được phép, email sai bị chặn", () => {
    expect(validateTaiXeForm(form({ email: "" })).values).not.toBeNull();
    expect(validateTaiXeForm(form({ email: "sai" })).invalid.email).toBe(true);
  });

  it("số GPLX phải đúng 12 chữ số", () => {
    expect(
      validateTaiXeForm(form({ licenseNumber: "123" })).invalid.licenseNumber,
    ).toBe(true);
    expect(
      validateTaiXeForm(form({ licenseNumber: "1234567890123" })).invalid
        .licenseNumber,
    ).toBe(true);
  });

  it("hạng GPLX phải nằm trong danh sách", () => {
    expect(
      validateTaiXeForm(form({ licenseClass: "Z9" })).invalid.licenseClass,
    ).toBe(true);
    expect(
      validateTaiXeForm({ ...EMPTY_TAI_XE_FORM, licenseClass: "" }).invalid
        .licenseClass,
    ).toBe(true);
  });

  it("hạn GPLX phải sau hôm nay", () => {
    expect(
      validateTaiXeForm(form({ licenseExpiresOn: "2026-01-15" })).invalid
        .licenseExpiresOn,
    ).toBe(true);
    expect(
      validateTaiXeForm(form({ licenseExpiresOn: "2026-01-14" })).invalid
        .licenseExpiresOn,
    ).toBe(true);
    expect(
      validateTaiXeForm(form({ licenseExpiresOn: "abc" })).invalid
        .licenseExpiresOn,
    ).toBe(true);
    expect(
      validateTaiXeForm(form({ licenseExpiresOn: "" })).invalid
        .licenseExpiresOn,
    ).toBe(true);
  });
});

describe("validateTaiXeForm — sửa (PATCH partial)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => vi.useRealTimers());

  it("chỉ trả field thay đổi", () => {
    const result = validateTaiXeForm(
      form({ fullName: "Nguyễn Văn B" }),
      { mode: "edit", initial: form() },
    );

    expect(result.values).toEqual({ fullName: "Nguyễn Văn B" });
  });

  it("cho phép giữ hạn GPLX cũ đã hết hạn nếu không sửa", () => {
    const initial = form({ licenseExpiresOn: "2020-01-01" });
    const result = validateTaiXeForm(
      { ...initial, email: "b@x.com" },
      { mode: "edit", initial },
    );

    expect(result.values).toEqual({ email: "b@x.com" });
    expect(result.errors).toEqual([]);
  });

  it("vẫn chặn khi người dùng sửa hạn GPLX thành quá khứ", () => {
    const initial = form();
    expect(
      validateTaiXeForm(
        { ...initial, licenseExpiresOn: "2026-01-01" },
        { mode: "edit", initial },
      ).invalid.licenseExpiresOn,
    ).toBe(true);
  });

  it("không đổi gì trả patch rỗng", () => {
    expect(
      validateTaiXeForm(form(), { mode: "edit", initial: form() }).values,
    ).toEqual({});
  });

  it("cho phép xoá email khi sửa", () => {
    const result = validateTaiXeForm(
      form({ email: "" }),
      { mode: "edit", initial: form() },
    );
    expect(result.values).toEqual({ email: "" });
    expect(result.errors).toEqual([]);
  });
});