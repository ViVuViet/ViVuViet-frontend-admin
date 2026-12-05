import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { loginAPI } from "@/api/auth/api/login";
import { getMeAPI } from "@/api/auth/api/get-me";
import { authApi, noAuthApi } from "@/api/method";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { makeMe } from "@/test/fixtures/me";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

describe("method — 5 động từ trả thẳng wsResponse đã bóc envelope", () => {
  it("get / post / put / patch / delete đều unwrap", async () => {
    const seen: { method: string; body: unknown }[] = [];
    const capture = async ({ request }: { request: Request }) => {
      const text = await request.text();
      seen.push({
        method: request.method,
        body: text ? JSON.parse(text) : null,
      });
      return HttpResponse.json(makeEnvelope({ method: request.method }));
    };

    server.use(
      http.get(`${base}/r`, capture),
      http.post(`${base}/r`, capture),
      http.put(`${base}/r`, capture),
      http.patch(`${base}/r`, capture),
      http.delete(`${base}/r`, capture),
    );

    await expect(authApi.get("/r")).resolves.toEqual({ method: "GET" });
    await expect(authApi.post("/r", { a: 1 })).resolves.toEqual({
      method: "POST",
    });
    await expect(authApi.put("/r", { b: 2 })).resolves.toEqual({
      method: "PUT",
    });
    await expect(authApi.patch("/r", { c: 3 })).resolves.toEqual({
      method: "PATCH",
    });
    await expect(authApi.delete("/r")).resolves.toEqual({ method: "DELETE" });

    const post = seen.find((call) => call.method === "POST");
    expect(post?.body).toEqual({ a: 1 });
  });
});

describe("endpoint — bọc body và trả wsResponse", () => {
  it("loginAPI gửi { wsRequest: payload } và trả cặp token", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${base}/auth/login`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          makeEnvelope({
            tokenType: "Bearer",
            accessToken: "a",
            refreshToken: "r",
            expiresIn: 3600,
          }),
        );
      }),
    );

    const res = await loginAPI({ identifier: "admin", password: "secret" });
    expect(body).toEqual({
      wsRequest: { identifier: "admin", password: "secret" },
    });
    expect(res.accessToken).toBe("a");
    expect(res.refreshToken).toBe("r");
  });

  it("getMeAPI gọi /me và trả hồ sơ đã bóc envelope", async () => {
    server.use(
      http.get(`${base}/me`, () => HttpResponse.json(makeEnvelope(makeMe()))),
    );

    await expect(getMeAPI()).resolves.toMatchObject({
      id: "user-1",
      fullName: "Quản trị viên",
    });
  });

  it("noAuthApi không gắn Authorization dù có token", async () => {
    let header: string | null = "unset";
    server.use(
      http.get(`${base}/public`, ({ request }) => {
        header = request.headers.get("authorization");
        return HttpResponse.json(makeEnvelope({}));
      }),
    );

    await noAuthApi.get("/public");
    expect(header).toBeNull();
  });
});
