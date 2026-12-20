import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { makeBookingDetail } from "@/test/fixtures/bookings";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { server } from "@/test/msw/server";

import type { DonDatCancelTarget } from "../../_hooks/use-don-dat-board";
import { DonDatCancelModal } from "../don-dat-cancel-modal";

const base = API_BASE_URL;
const TARGET: DonDatCancelTarget = {
  id: "bk-1",
  ma: "BK-1001",
  khach: "Trần Thị B",
};

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

function renderModal(
  props: Partial<Parameters<typeof DonDatCancelModal>[0]> = {},
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const onClose = props.onClose ?? vi.fn();
  const onDone = props.onDone ?? vi.fn();
  const result = render(
    <DonDatCancelModal
      companyId="c1"
      target={TARGET}
      {...props}
      onClose={onClose}
      onDone={onDone}
    />,
    { wrapper: wrapper(client) },
  );
  return { ...result, onClose, onDone };
}

describe("DonDatCancelModal — hủy đơn đặt vé", () => {
  it("không render hộp thoại khi chưa chọn đơn", () => {
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <DonDatCancelModal
          companyId="c1"
          target={null}
          onClose={() => {}}
          onDone={() => {}}
        />
      </QueryClientProvider>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lý do rỗng thì báo lỗi tại chỗ và không gọi API", async () => {
    const user = userEvent.setup();
    let calls = 0;
    server.use(
      http.post(`${base}/bus-companies/c1/bookings/bk-1/cancel`, () => {
        calls += 1;
        return HttpResponse.json(makeEnvelope(makeBookingDetail()));
      }),
    );
    const { onDone } = renderModal();

    await user.click(
      screen.getByRole("button", { name: "Xác nhận hủy đơn" }),
    );

    expect(
      screen.getByText("Vui lòng nhập lý do hủy đơn."),
    ).toBeInTheDocument();
    expect(calls).toBe(0);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("nhập lý do hợp lệ gọi API và báo hoàn tất", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`${base}/bus-companies/c1/bookings/bk-1/cancel`, () =>
        HttpResponse.json(makeEnvelope(makeBookingDetail())),
      ),
    );
    const { onDone } = renderModal();

    await user.type(
      screen.getByLabelText(/Lý do hủy/),
      "Khách yêu cầu hủy",
    );
    await user.click(
      screen.getByRole("button", { name: "Xác nhận hủy đơn" }),
    );

    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    expect(onDone.mock.calls[0][0]).toContain("Đã hủy đơn BK-1001");
  });

  it("API lỗi thì hiển thị thông điệp lỗi từ backend", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`${base}/bus-companies/c1/bookings/bk-1/cancel`, () =>
        HttpResponse.json(makeEnvelope(null, 1, "Đơn đã hoàn thành, không thể hủy"), {
          status: 400,
        }),
      ),
    );
    renderModal();

    await user.type(screen.getByLabelText(/Lý do hủy/), "Hủy giúp");
    await user.click(
      screen.getByRole("button", { name: "Xác nhận hủy đơn" }),
    );

    expect(
      await screen.findByText("Đơn đã hoàn thành, không thể hủy"),
    ).toBeInTheDocument();
  });
});
