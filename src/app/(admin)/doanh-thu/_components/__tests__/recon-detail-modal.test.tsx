import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TripDetailPassenger } from "@/api/chuyen/api/types";
import { makeTicket } from "@/test/fixtures/tickets";
import {
  mapReconPassengers,
  sumReconPassengers,
  type ReconDetailTarget,
} from "../../_utils/map-recon-detail";
import { ReconDetailModal } from "../recon-detail-modal";

function makePassenger(
  overrides: Partial<TripDetailPassenger> = {}
): TripDetailPassenger {
  return {
    ...makeTicket(),
    bookingId: "booking-1",
    bookingCode: "BK-1",
    bookingStatus: "CONFIRMED",
    contactName: "Người liên hệ",
    contactPhone: "0900000000",
    ...overrides,
  };
}

const target: ReconDetailTarget = {
  tripId: "trip-1",
  tripCode: "VC-1001",
  routeName: "Hà Nội → Vinh",
  departureLabel: "15/01 · 08:00",
  expectedRevenue: 250000,
  collectedRevenue: 180000,
  difference: -70000,
};

describe("ReconDetailModal — tiền từng khách đã đóng", () => {
  it("hiển thị số tiền tài xế thực thu, không lấy giá vé", () => {
    const passengers = mapReconPassengers([
      makePassenger({ fareAmount: 250000, collectedAmount: 180000 }),
    ]);
    const totals = sumReconPassengers(passengers);

    render(
      <ReconDetailModal
        target={target}
        passengers={passengers}
        totals={totals}
        isLoading={false}
        isError={false}
        errorText=""
        onClose={() => {}}
        onRetry={() => {}}
      />
    );

    expect(screen.getByText("VC-1001")).toBeInTheDocument();
    expect(screen.getByText("Tiền từng khách đã đóng")).toBeInTheDocument();

    const list = screen.getByRole("list", {
      name: "Danh sách thu tiền từng khách",
    });
    const passenger = within(list).getByRole("listitem");
    expect(within(passenger).getByText("180.000đ")).toBeInTheDocument();
    expect(
      within(passenger).getByText("Giá vé 250.000đ")
    ).toBeInTheDocument();
  });

  it("khách chưa thu hiển thị Chưa thu, không hiện giá vé thành số đã đóng", () => {
    const passengers = mapReconPassengers([
      makePassenger({
        paymentCollected: null,
        collectedAmount: null,
        collectedAt: null,
      }),
    ]);
    const totals = sumReconPassengers(passengers);

    render(
      <ReconDetailModal
        target={target}
        passengers={passengers}
        totals={totals}
        isLoading={false}
        isError={false}
        errorText=""
        onClose={() => {}}
        onRetry={() => {}}
      />
    );

    const list = screen.getByRole("list", {
      name: "Danh sách thu tiền từng khách",
    });
    const passenger = within(list).getByRole("listitem");
    expect(within(passenger).getAllByText("Chưa thu")).toHaveLength(2);
    expect(
      within(passenger).getByText("Giá vé 250.000đ")
    ).toBeInTheDocument();
    expect(within(passenger).queryByText("250.000đ")).toBeNull();
  });
});