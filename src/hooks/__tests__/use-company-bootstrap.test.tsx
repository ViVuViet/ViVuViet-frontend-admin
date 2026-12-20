import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { removeItem, setItem } from "@/config/storage";
import { useCompanyStore } from "@/global-states/company-store";
import { makeCompany } from "@/test/fixtures/companies";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { server } from "@/test/msw/server";
import { useCompanyBootstrap } from "../use-company-bootstrap";

const base = API_BASE_URL;

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

function companiesHandler(ids: string[]) {
  return http.get(`${base}/me/companies`, () =>
    HttpResponse.json(makeEnvelope(ids.map((companyId) => makeCompany({ companyId })))),
  );
}

function render() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useCompanyBootstrap(), { wrapper: wrapper(client) });
}

describe("useCompanyBootstrap — đồng bộ hãng đang quản lý", () => {
  beforeEach(() => {
    useCompanyStore.setState({ companyId: null, hydrated: false });
    removeItem(STORAGE_KEYS.SELECTED_COMPANY);
  });

  it("khôi phục companyId đã lưu nếu còn hợp lệ", async () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "c2");
    server.use(companiesHandler(["c1", "c2"]));

    render();
    await waitFor(() =>
      expect(useCompanyStore.getState().companyId).toBe("c2"),
    );
  });

  it("lưu giá trị không còn hợp lệ → chọn hãng đầu tiên", async () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "cX");
    server.use(companiesHandler(["c1", "c2"]));

    render();
    await waitFor(() =>
      expect(useCompanyStore.getState().companyId).toBe("c1"),
    );
  });

  it("chưa có lựa chọn → chọn hãng đầu tiên", async () => {
    server.use(companiesHandler(["c1", "c2"]));

    render();
    await waitFor(() =>
      expect(useCompanyStore.getState().companyId).toBe("c1"),
    );
  });

  it("danh sách hãng rỗng → xoá lựa chọn", async () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "c1");
    server.use(companiesHandler([]));

    render();
    await waitFor(() =>
      expect(useCompanyStore.getState().hydrated).toBe(true),
    );
    await waitFor(() =>
      expect(useCompanyStore.getState().companyId).toBeNull(),
    );
  });
});
