import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { replace } from "@/test/mocks/next-navigation";
import { server } from "@/test/msw/server";
import { useAdminLogout } from "../use-admin-logout";

const base = API_BASE_URL;

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

function seed() {
  setItem(STORAGE_KEYS.ACCESS_TOKEN, "a");
  setItem(STORAGE_KEYS.REFRESH_TOKEN, "r");
  useSessionStore.setState({ user: { name: "Quản trị" }, hydrated: true });
}

describe("useAdminLogout", () => {
  beforeEach(() => {
    replace.mockReset();
    useSessionStore.setState({ user: null, hydrated: false });
  });

  it("đăng xuất thành công: xoá cache me, xoá phiên và về trang đăng nhập", async () => {
    seed();
    const client = new QueryClient();
    const removeSpy = vi.spyOn(client, "removeQueries");

    server.use(
      http.post(`${base}/auth/logout`, () =>
        HttpResponse.json(makeEnvelope(null)),
      ),
    );

    const { result } = renderHook(() => useAdminLogout(), {
      wrapper: wrapper(client),
    });

    act(() => result.current.logout());

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: ["me"] });
    expect(useSessionStore.getState().user).toBeNull();
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("kể cả khi API lỗi, onSettled vẫn xoá phiên và điều hướng", async () => {
    seed();
    const client = new QueryClient();

    server.use(
      http.post(`${base}/auth/logout`, () =>
        HttpResponse.json(makeEnvelope(null, 1, "lỗi"), { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useAdminLogout(), {
      wrapper: wrapper(client),
    });

    act(() => result.current.logout());

    await waitFor(() => expect(useSessionStore.getState().user).toBeNull());
    expect(replace).toHaveBeenCalledWith("/");
  });
});
