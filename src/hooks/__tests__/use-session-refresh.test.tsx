import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { useSessionRefresh } from "../use-session-refresh";
import { replace } from "@/test/mocks/next-navigation";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

function envelope<T>(wsResponse: T, code = 0, message = "OK") {
  return { code, message, wsResponse };
}

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

function seedSession(expiresAt: number | null) {
  setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-cu");
  setItem(STORAGE_KEYS.REFRESH_TOKEN, "refresh-cu");
  useSessionStore.setState({
    user: { name: "Quản trị" },
    expiresAt,
    hydrated: true,
  });
}

describe("useSessionRefresh", () => {
  beforeEach(() => {
    replace.mockReset();
    useSessionStore.setState({ user: null, expiresAt: null, hydrated: false });
  });

  it("chưa biết hạn token → làm mới ngay và cập nhật token mới", async () => {
    seedSession(null);
    let calls = 0;
    server.use(
      http.post(`${base}/auth/refresh`, () => {
        calls += 1;
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "access-moi",
            refreshToken: "refresh-moi",
            expiresIn: 3600,
          }),
        );
      }),
    );

    const client = new QueryClient();
    const { unmount } = renderHook(() => useSessionRefresh(), {
      wrapper: wrapper(client),
    });

    await waitFor(() => expect(calls).toBe(1));
    await waitFor(() =>
      expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("access-moi"),
    );
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBe("refresh-moi");
    expect(useSessionStore.getState().expiresAt).not.toBeNull();

    unmount();
  });

  it("token còn hạn xa → không gọi refresh ngay", async () => {
    seedSession(Date.now() + 3_600_000);
    let calls = 0;
    server.use(
      http.post(`${base}/auth/refresh`, () => {
        calls += 1;
        return HttpResponse.json(envelope({}));
      }),
    );

    const client = new QueryClient();
    const { unmount } = renderHook(() => useSessionRefresh(), {
      wrapper: wrapper(client),
    });

    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(calls).toBe(0);

    unmount();
  });

  it("refresh thất bại → đăng xuất, xoá token/cache và về trang đăng nhập", async () => {
    seedSession(null);
    const client = new QueryClient();
    const clearSpy = vi.spyOn(client, "clear");

    server.use(
      http.post(`${base}/auth/refresh`, () =>
        HttpResponse.json(
          envelope(null, 6, "Refresh chết"),
          { status: 401 },
        ),
      ),
    );

    const { unmount } = renderHook(() => useSessionRefresh(), {
      wrapper: wrapper(client),
    });

    await waitFor(() => expect(useSessionStore.getState().user).toBeNull());
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    expect(clearSpy).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith("/");

    unmount();
  });

  it("không có token trong storage → không refresh", async () => {
    useSessionStore.setState({
      user: { name: "A" },
      expiresAt: null,
      hydrated: true,
    });
    let calls = 0;
    server.use(
      http.post(`${base}/auth/refresh`, () => {
        calls += 1;
        return HttpResponse.json(envelope({}));
      }),
    );

    const client = new QueryClient();
    const { unmount } = renderHook(() => useSessionRefresh(), {
      wrapper: wrapper(client),
    });

    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(calls).toBe(0);

    unmount();
  });
});