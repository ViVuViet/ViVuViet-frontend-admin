import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { makeMe } from "@/test/fixtures/me";
import { server } from "@/test/msw/server";
import { useAdminAccess } from "../use-admin-access";

const base = API_BASE_URL;

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

function render(enabled: boolean) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useAdminAccess(enabled), { wrapper: wrapper(client) });
}

function meHandler(overrides: Parameters<typeof makeMe>[0] = {}) {
  return http.get(`${base}/me`, () =>
    HttpResponse.json(makeEnvelope(makeMe(overrides))),
  );
}

describe("useAdminAccess — trạng thái quyền vào khu quản trị", () => {
  it("ACTIVE + COMPANY_ADMIN → ready", async () => {
    server.use(meHandler());
    const { result } = render(true);

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.me?.id).toBe("user-1");
    expect(result.current.denial).toBeNull();
  });

  it("tài khoản chưa ACTIVE → denied (account-inactive)", async () => {
    server.use(meHandler({ accountStatus: "PENDING" }));
    const { result } = render(true);

    await waitFor(() => expect(result.current.status).toBe("denied"));
    expect(result.current.denial?.reason).toBe("account-inactive");
  });

  it("không có authority COMPANY_ADMIN → denied (no-company-admin)", async () => {
    server.use(meHandler({ authorities: ["DRIVER:company-1"] }));
    const { result } = render(true);

    await waitFor(() => expect(result.current.status).toBe("denied"));
    expect(result.current.denial?.reason).toBe("no-company-admin");
  });

  it("/me lỗi → error để UI thử lại", async () => {
    server.use(
      http.get(`${base}/me`, () =>
        HttpResponse.json(makeEnvelope(null, 1, "boom"), { status: 500 }),
      ),
    );
    const { result } = render(true);

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.me).toBeNull();
  });

  it("enabled = false → giữ trạng thái loading, không gọi API", async () => {
    let calls = 0;
    server.use(
      http.get(`${base}/me`, () => {
        calls += 1;
        return HttpResponse.json(makeEnvelope(makeMe()));
      }),
    );
    const { result } = render(false);

    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(result.current.status).toBe("loading");
    expect(calls).toBe(0);
  });
});
