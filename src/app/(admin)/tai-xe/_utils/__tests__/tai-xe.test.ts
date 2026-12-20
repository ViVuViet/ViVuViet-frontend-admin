import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeDriver } from "@/test/fixtures/drivers";
import { mapDriver } from "../map-driver";
import {
  daHetHan,
  formatDateTime,
  formatNgay,
  laSapHetHan,
  nhomGplx,
  soNgayConLai,
} from "../tai-xe";
import { confirmDescription } from "../tai-xe-form";

describe("định dạng GPLX/ngày", () => {
  it("nhóm 12 chữ số GPLX thành 3 nhóm 4", () => {
    expect(nhomGplx("012345678901")).toBe("0123 4567 8901");
    expect(nhomGplx("1234")).toBe("1234");
    expect(nhomGplx("")).toBe("");
  });

  it("formatNgay/formatDateTime trả — khi thiếu hoặc sai", () => {
    expect(formatNgay(null)).toBe("—");
    expect(formatNgay("abc")).toBe("—");
    expect(formatNgay("2026-01-05T08:00:00+07:00")).toBe("05/01/2026");
    expect(formatDateTime("abc")).toBe("—");
    expect(formatDateTime("2026-01-05T08:07:00+07:00")).toBe(
      "05/01/2026 08:07",
    );
  });
});

describe("cảnh báo hạn GPLX", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => vi.useRealTimers());

  it("soNgayConLai tính theo ngày local", () => {
    expect(soNgayConLai("2026-01-15")).toBe(0);
    expect(soNgayConLai("2026-01-20")).toBe(5);
    expect(soNgayConLai("2026-01-10")).toBe(-5);
    expect(Number.isNaN(soNgayConLai("abc"))).toBe(true);
  });

  it("laSapHetHan trong cửa sổ 45 ngày (bao gồm biên)", () => {
    expect(laSapHetHan("2026-01-15")).toBe(true);
    expect(laSapHetHan("2026-03-01")).toBe(true);
    expect(laSapHetHan("2026-03-02")).toBe(false);
    expect(laSapHetHan("2026-01-14")).toBe(false);
    expect(laSapHetHan("abc")).toBe(false);
  });

  it("daHetHan chỉ đúng khi còn số ngày âm", () => {
    expect(daHetHan("2026-01-14")).toBe(true);
    expect(daHetHan("2026-01-15")).toBe(false);
    expect(daHetHan("abc")).toBe(false);
  });
});

describe("mapDriver", () => {
  it("map đủ trường và trạng thái", () => {
    expect(mapDriver(makeDriver())).toMatchObject({
      id: "driver-1",
      ten: "Nguyễn Văn Tài",
      soDienThoai: "0912345678",
      email: "tai@x.com",
      gplx: "0123 4567 8901",
      gplxRaw: "012345678901",
      hangGplx: "D1",
      hanGplx: "2027-06-30",
      trips30Days: 12,
      trangThai: "active",
      statusNote: "",
      ngayTao: "01/01/2026",
    });
  });

  it("tài xế legacy thiếu hồ sơ không vỡ UI", () => {
    const driver = mapDriver(
      makeDriver({
        phone: null,
        email: null,
        licenseNumber: null,
        licenseClass: null,
        licenseExpiresOn: null,
        statusNote: null,
        status: "LOCKED",
      }),
    );

    expect(driver).toMatchObject({
      soDienThoai: "",
      email: "",
      gplx: "—",
      gplxRaw: "",
      hangGplx: "",
      hanGplx: "",
      trangThai: "locked",
      statusNote: "",
    });
  });
});

describe("confirmDescription", () => {
  const driver = mapDriver(makeDriver());
  it("mô tả đúng theo thao tác", () => {
    expect(confirmDescription("lock", driver)).toContain("không thể được phân công");
    expect(confirmDescription("unlock", driver)).toContain("hoạt động trở lại");
    expect(confirmDescription("reset", driver)).toContain("Mật khẩu tạm");
  });

  it("fallback tên khi chưa chọn tài xế", () => {
    expect(confirmDescription("lock", null)).toContain("Tài xế");
  });
});