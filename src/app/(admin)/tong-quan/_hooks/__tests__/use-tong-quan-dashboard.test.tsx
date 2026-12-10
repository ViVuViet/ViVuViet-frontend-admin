import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import type { BackendDashboardOverviewResponse } from "@/api/tong-quan/api/get-overview";
import { useCompanyStore } from "@/global-states/company-store";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { server } from "@/test/msw/server";

import { useTongQuanDashboard } from "../use-tong-quan-dashboard";

const base = API_BASE_URL;

const OVERVIEW: BackendDashboardOverviewResponse = {
  summary: {
    totalTrips: 0,
    draft: 0,
    scheduled: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0,
    confirmedTickets: 0,
    confirmedTicketValue: 0,
    actualCollected: 0,
    previousTotalTrips: 0,
    previousConfirmedTickets: 0,
    previousConfirmedTicketValue: 0,
    tripsChangePct: null,
    ticketsChangePct: null,
    ticketValueChangePct: null,
    currency: "VND",
    ticketValueNote: "",
  },
  tripPoints: [],
  todayTrips: [],
  topDrivers: [],
  topRoutes: [],
  openIncidents: [],
};

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useTongQuanDashboard — làm mới dashboard", () => {
  beforeEach(() => {
    useCompanyStore.setState({ companyId: "c1", hydrated: true });
    server.use(
      http.get(`${base}/bus-companies/c1/dashboard/overview`, () =>
        HttpResponse.json(makeEnvelope(OVERVIEW)),
      ),
    );
  });

  afterEach(() => {
    useCompanyStore.setState({ companyId: null, hydrated: false });
  });

  it("reload invalidate đúng key dashboard-overview (BUG-ADM-05)", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const spy = vi.spyOn(client, "invalidateQueries");

    const { result } = renderHook(() => useTongQuanDashboard(), {
      wrapper: wrapper(client),
    });

    /* Chờ query chạy xong để chắc chắn dashboard đã khởi tạo. */
    await waitFor(() => expect(result.current.isError).toBe(false));

    act(() => result.current.reload());

    expect(spy).toHaveBeenCalledWith({
      queryKey: ["dashboard-overview", "c1"],
    });
  });
});
