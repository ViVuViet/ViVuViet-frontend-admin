import { describe, expect, it } from "vitest";

import { APP_CODE, ApiError, wrapRequest } from "@/api/types";

describe("APP_CODE — mã nghiệp vụ backend", () => {
  it("giữ đúng giá trị hợp đồng (SUCCESS = 0, INVALID_TOKEN = 6)", () => {
    expect(APP_CODE.SUCCESS).toBe(0);
    expect(APP_CODE.INVALID_TOKEN).toBe(6);
    expect(APP_CODE).toMatchObject({
      SUCCESS: 0,
      UNKNOWN_ERROR: 1,
      USER_DEACTIVATE: 2,
      USER_EXITS: 3,
      INPUT_INVALID: 4,
      INVALID_PASSWORD: 5,
      INVALID_TOKEN: 6,
    });
  });
});

describe("ApiError", () => {
  it("là Error với name/code/status đúng", () => {
    const err = new ApiError(4, "sai dữ liệu", 400);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.name).toBe("ApiError");
    expect(err.code).toBe(4);
    expect(err.status).toBe(400);
    expect(err.message).toBe("sai dữ liệu");
  });

  it("status tùy chọn (undefined khi không truyền)", () => {
    const err = new ApiError(1, "boom");
    expect(err.status).toBeUndefined();
  });
});

describe("wrapRequest — bọc body theo hợp đồng", () => {
  it("bọc payload vào { wsRequest }", () => {
    expect(wrapRequest({ a: 1 })).toEqual({ wsRequest: { a: 1 } });
    expect(wrapRequest("x")).toEqual({ wsRequest: "x" });
    expect(wrapRequest(null)).toEqual({ wsRequest: null });
  });

  it("không mutate payload gốc", () => {
    const payload = { a: 1 };
    wrapRequest(payload);
    expect(payload).toEqual({ a: 1 });
  });
});
