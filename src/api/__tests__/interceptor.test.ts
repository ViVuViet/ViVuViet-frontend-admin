import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { authApi, noAuthApi } from "@/api/method";
import { APP_CODE, ApiError } from "@/api/types";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, removeItem, setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

const tokens = {
  tokenType: "Bearer",
  accessToken: "new",
  refreshToken: "r-new",
  expiresIn: 3600,
};

function seedTokens() {
  setItem(STORAGE_KEYS.ACCESS_TOKEN, "old");
  setItem(STORAGE_KEYS.REFRESH_TOKEN, "r-old");
  useSessionStore.setState({ user: { name: "Quản trị" }, hydrated: true });
}

describe("interceptor — bóc envelope", () => {
  it("code = 0 → trả thẳng wsResponse", async () => {
    server.use(
      http.get(`${base}/plain`, () =>
        HttpResponse.json(makeEnvelope({ ok: 1, list: [1, 2] })),
      ),
    );

    await expect(noAuthApi.get("/plain")).resolves.toEqual({
      ok: 1,
      list: [1, 2],
    });
  });

  it("body không có `code` → trả nguyên body thô", async () => {
    server.use(
      http.get(`${base}/raw`, () => HttpResponse.json({ hello: "world" })),
    );

    await expect(noAuthApi.get("/raw")).resolves.toEqual({ hello: "world" });
  });

  it("code ≠ 0 → reject ApiError(code, message, status)", async () => {
    server.use(
      http.get(`${base}/bad`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INPUT_INVALID, "Sai dữ liệu")),
      ),
    );

    await expect(noAuthApi.get("/bad")).rejects.toBeInstanceOf(ApiError);
    await expect(noAuthApi.get("/bad")).rejects.toMatchObject({
      code: APP_CODE.INPUT_INVALID,
      message: "Sai dữ liệu",
      status: 200,
    });
  });

  it("HTTP 500 kèm envelope → ApiError giữ code/status", async () => {
    server.use(
      http.get(`${base}/boom`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.UNKNOWN_ERROR, "Lỗi"), {
          status: 500,
        }),
      ),
    );

    await expect(noAuthApi.get("/boom")).rejects.toMatchObject({
      code: APP_CODE.UNKNOWN_ERROR,
      status: 500,
    });
  });

  it("HTTP 500 không envelope → reject lỗi gốc (không phải ApiError)", async () => {
    server.use(
      http.get(`${base}/raw-500`, () => new HttpResponse("nope", { status: 500 })),
    );

    await expect(noAuthApi.get("/raw-500")).rejects.toThrow();
  });
});

describe("interceptor — gắn token theo client", () => {
  beforeEach(() => {
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  });

  it("authApi gắn Bearer token; noAuthApi thì không", async () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "tok-1");
    let authHeader: string | null = "unset";
    let noAuthHeader: string | null = "unset";

    server.use(
      http.get(`${base}/who`, ({ request }) => {
        authHeader = request.headers.get("authorization");
        return HttpResponse.json(makeEnvelope({}));
      }),
      http.get(`${base}/pub`, ({ request }) => {
        noAuthHeader = request.headers.get("authorization");
        return HttpResponse.json(makeEnvelope({}));
      }),
    );

    await authApi.get("/who");
    await noAuthApi.get("/pub");

    expect(authHeader).toBe("Bearer tok-1");
    expect(noAuthHeader).toBeNull();
  });

  it("không có token thì authApi không gắn header", async () => {
    let authHeader: string | null = "unset";
    server.use(
      http.get(`${base}/who2`, ({ request }) => {
        authHeader = request.headers.get("authorization");
        return HttpResponse.json(makeEnvelope({}));
      }),
    );

    await authApi.get("/who2");
    expect(authHeader).toBeNull();
  });
});

describe("interceptor — 401 và làm mới token", () => {
  beforeEach(() => {
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    useSessionStore.setState({ user: null, hydrated: false });
  });

  it("401 → refresh thành công và gửi lại đúng một lần", async () => {
    seedTokens();
    let secureCalls = 0;
    let refreshCalls = 0;

    server.use(
      http.get(`${base}/secure`, ({ request }) => {
        secureCalls += 1;
        if (request.headers.get("authorization") === "Bearer new") {
          return HttpResponse.json(makeEnvelope({ ok: true }));
        }
        return HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"), {
          status: 401,
        });
      }),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    await expect(authApi.get("/secure")).resolves.toEqual({ ok: true });
    expect(secureCalls).toBe(2);
    expect(refreshCalls).toBe(1);
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("new");
  });

  it("hai request 401 đồng thời chỉ refresh MỘT lần (gộp promise)", async () => {
    seedTokens();
    let refreshCalls = 0;

    server.use(
      http.get(`${base}/secure2`, ({ request }) => {
        if (request.headers.get("authorization") === "Bearer new") {
          return HttpResponse.json(makeEnvelope({ ok: true }));
        }
        return HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"), {
          status: 401,
        });
      }),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    const [a, b] = await Promise.all([
      authApi.get("/secure2"),
      authApi.get("/secure2"),
    ]);
    expect(a).toEqual({ ok: true });
    expect(b).toEqual({ ok: true });
    expect(refreshCalls).toBe(1);
  });

  it("không có refresh token → kết thúc phiên và reject INVALID_TOKEN", async () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "old");
    useSessionStore.setState({ user: { name: "A" }, hydrated: true });
    let refreshCalls = 0;

    server.use(
      http.get(`${base}/secure3`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"), {
          status: 401,
        }),
      ),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    await expect(authApi.get("/secure3")).rejects.toMatchObject({
      code: APP_CODE.INVALID_TOKEN,
      status: 401,
    });
    expect(refreshCalls).toBe(0);
    expect(useSessionStore.getState().user).toBeNull();
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("refresh thất bại → xóa phiên và reject", async () => {
    seedTokens();
    server.use(
      http.get(`${base}/secure4`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"), {
          status: 401,
        }),
      ),
      http.post(`${base}/auth/refresh`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "chết"), {
          status: 401,
        }),
      ),
    );

    await expect(authApi.get("/secure4")).rejects.toMatchObject({
      code: APP_CODE.INVALID_TOKEN,
    });
    expect(useSessionStore.getState().user).toBeNull();
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
  });

  it("gửi lại vẫn 401 → chỉ refresh một lần rồi kết thúc phiên", async () => {
    seedTokens();
    let refreshCalls = 0;
    server.use(
      http.get(`${base}/secure5`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"), {
          status: 401,
        }),
      ),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    await expect(authApi.get("/secure5")).rejects.toMatchObject({
      code: APP_CODE.INVALID_TOKEN,
    });
    expect(refreshCalls).toBe(1);
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("lỗi nghiệp vụ INVALID_TOKEN kèm HTTP 200 cũng kích hoạt refresh", async () => {
    seedTokens();
    let refreshCalls = 0;
    server.use(
      http.get(`${base}/secure6`, ({ request }) => {
        if (request.headers.get("authorization") === "Bearer new") {
          return HttpResponse.json(makeEnvelope({ ok: true }));
        }
        return HttpResponse.json(
          makeEnvelope(null, APP_CODE.INVALID_TOKEN, "hết hạn"),
        );
      }),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    await expect(authApi.get("/secure6")).resolves.toEqual({ ok: true });
    expect(refreshCalls).toBe(1);
  });

  it("lỗi nghiệp vụ KHÔNG phải INVALID_TOKEN không refresh, reject thẳng", async () => {
    seedTokens();
    let refreshCalls = 0;
    server.use(
      http.get(`${base}/biz`, () =>
        HttpResponse.json(makeEnvelope(null, APP_CODE.INPUT_INVALID, "sai")),
      ),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(makeEnvelope(tokens));
      }),
    );

    await expect(authApi.get("/biz")).rejects.toMatchObject({
      code: APP_CODE.INPUT_INVALID,
    });
    expect(refreshCalls).toBe(0);
    expect(useSessionStore.getState().user).not.toBeNull();
  });
});
