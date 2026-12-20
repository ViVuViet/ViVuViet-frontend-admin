import { describe, expect, it } from "vitest";

import { dateInTimeZone } from "../vn-date";

describe("dateInTimeZone — ngày theo múi giờ", () => {
  it("trả đúng ngày giờ VN cho mốc rạng sáng (khác ngày UTC)", () => {
    /* 2026-03-01T00:30 giờ VN = 2026-02-28T17:30Z → UTC cho ngày 28/02. */
    const moment = new Date("2026-02-28T17:30:00Z");
    expect(dateInTimeZone(moment, "Asia/Ho_Chi_Minh")).toBe("2026-03-01");
    expect(moment.toISOString().slice(0, 10)).toBe("2026-02-28");
  });

  it("đúng ngày khi mốc là 23:30 giờ VN", () => {
    /* 2026-03-01T23:30 giờ VN = 2026-03-01T16:30Z. */
    expect(
      dateInTimeZone(new Date("2026-03-01T16:30:00Z"), "Asia/Ho_Chi_Minh"),
    ).toBe("2026-03-01");
  });

  it("trả chuỗi rỗng khi mốc không hợp lệ", () => {
    expect(dateInTimeZone(new Date("abc"), "Asia/Ho_Chi_Minh")).toBe("");
  });
});
