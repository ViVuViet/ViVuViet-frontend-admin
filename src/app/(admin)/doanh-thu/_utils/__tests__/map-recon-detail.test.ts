import { describe, expect, it } from "vitest";

import type { TripDetailPassenger } from "@/api/chuyen/api/types";
import { makeTicket } from "@/test/fixtures/tickets";
import { mapReconPassengers, sumReconPassengers } from "../map-recon-detail";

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

describe("mapReconPassengers", () => {
  it("giữ số tiền tài xế thực thu, không lấy giá vé", () => {
    const [row] = mapReconPassengers([
      makePassenger({ fareAmount: 250000, collectedAmount: 180000 }),
    ]);

    expect(row.collectedAmount).toBe(180000);
    expect(row.fareAmount).toBe(250000);
    expect(row.collected).toBe(true);
  });

  it("đánh dấu chưa thu và vé hủy đúng trạng thái", () => {
    const rows = mapReconPassengers([
      makePassenger({
        id: "t1",
        paymentCollected: null,
        collectedAmount: null,
        collectedAt: null,
      }),
      makePassenger({ id: "t2", status: "CANCELLED" }),
      makePassenger({ id: "t3", status: "EXPIRED" }),
    ]);

    expect(rows[0]).toMatchObject({ collected: false, collectedAmount: null });
    expect(rows[1].cancelled).toBe(true);
    expect(rows[2].cancelled).toBe(true);
  });

  it("định dạng thời điểm thu và fallback SĐT rỗng", () => {
    const [row] = mapReconPassengers([
      makePassenger({
        passengerPhone: "",
        collectedAt: "2026-01-15T08:30:00+07:00",
      }),
    ]);

    expect(row.passengerPhone).toBe("");
    expect(row.collectedAtLabel).toBe("15/01 · 08:30");
  });
});

describe("sumReconPassengers", () => {
  it("dự kiến chỉ tính vé CONFIRMED, thực thu cộng collectedAmount", () => {
    const totals = sumReconPassengers(
      mapReconPassengers([
        makePassenger({
          id: "t1",
          fareAmount: 250000,
          collectedAmount: 200000,
        }),
        makePassenger({
          id: "t2",
          fareAmount: 250000,
          collectedAmount: 250000,
        }),
        makePassenger({
          id: "t3",
          fareAmount: 300000,
          status: "CANCELLED",
          paymentCollected: null,
          collectedAmount: null,
        }),
      ])
    );

    expect(totals).toEqual({
      bookedTickets: 2,
      collectedTickets: 2,
      expectedRevenue: 500000,
      collectedRevenue: 450000,
      difference: -50000,
    });
  });

  it("vé chưa thu không cộng vào thực thu", () => {
    const totals = sumReconPassengers(
      mapReconPassengers([
        makePassenger({
          paymentCollected: null,
          collectedAmount: null,
          collectedAt: null,
        }),
      ])
    );

    expect(totals.collectedRevenue).toBe(0);
    expect(totals.collectedTickets).toBe(0);
    expect(totals.difference).toBe(-250000);
  });
});