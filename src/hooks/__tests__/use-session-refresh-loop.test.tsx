import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { server } from "@/test/msw/server";
import { useSessionRefresh } from "../use-session-refresh";

const base = API_BASE_URL;

function envelope<T>(wsResponse: T) {
  return { code: 0, message: "OK", wsResponse };
}

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

function seedSession(expiresAt: number | null) {
  setItem(STORAGE_KEYS.ACCESS_TOKEN, "a");
  setItem(STORAGE_KEYS.REFRESH_TOKEN, "r");
  useSessionStore.setState({
    user: { name: "Quản trị" },
    expiresAt,
    hydrated: true,
  });
}

function refreshHandler(expiresIn: number, onCall: () => void) {
  return http.post(`${base}/auth/refresh`, () => {
    onCall();
    return HttpResponse.json(
      envelope({
        tokenType: "Bearer",
        accessToken: `a-${expiresIn}`,
        refreshToken: "r",
        expiresIn,
      }),
    );
  });
}

describe("useSessionRefresh — không làm mới lặp vô hạn", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, expiresAt: null, hydrated: false });
  });

  it("token ban đầu ngắn nhưng server trả TTL dài → chỉ refresh đúng một lần", async () => {
    seedSession(Date.now() + 5_000);
    let calls = 0;
    server.use(refreshHandler(3600, () => (calls += 1)));

    const client = new QueryClient();
    const { unmount } = renderHook(() => useSessionRefresh(), {
      wrapper: wrapper(client),
    });

    await waitFor(() => expect(calls).toBe(1));
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(calls).toBe(1);

    unmount();
  });

  it.fails(
    "BUG-ADM-04: TTL ngắn (≤ 60s) không được gọi refresh lặp vô hạn",
    async () => {
      seedSession(Date.now() + 10_000);
      let calls = 0;
      server.use(refreshHandler(10, () => (calls += 1)));

      const client = new QueryClient();
      const { unmount } = renderHook(() => useSessionRefresh(), {
        wrapper: wrapper(client),
      });

      await waitFor(() => expect(calls).toBeGreaterThanOrEqual(1));
      /* Chờ một nhịp: nếu đúng, chỉ có một lần refresh; nếu lỗi, sẽ tăng liên tục. */
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(calls).toBe(1);

      unmount();
    },
  );
});
