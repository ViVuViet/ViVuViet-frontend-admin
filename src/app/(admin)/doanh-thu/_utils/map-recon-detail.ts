import type { TripDetailPassenger } from "@/api/chuyen/api/types";

/* Chuyến đang mở modal chi tiết thu tiền trong bảng đối soát. */
export type ReconDetailTarget = {
  tripId: string;
  tripCode: string;
  routeName: string;
  departureLabel: string;
  expectedRevenue: number;
  collectedRevenue: number;
  difference: number;
};

/* Một khách trong chuyến kèm số tiền tài xế thực thu (không suy từ giá vé). */
export type ReconPassengerRow = {
  id: string;
  ticketCode: string;
  passengerName: string;
  passengerPhone: string;
  seatCode: string;
  fareAmount: number;
  collectedAmount: number | null;
  collectedAtLabel: string | null;
  collected: boolean;
  cancelled: boolean;
  confirmed: boolean;
};

/* Tổng hợp tiền thực thu của chuyến tính từ từng vé. */
export type ReconDetailTotals = {
  bookedTickets: number;
  collectedTickets: number;
  expectedRevenue: number;
  collectedRevenue: number;
  difference: number;
};

const pad2 = (value: number) => String(value).padStart(2, "0");

/* Mốc ISO → "dd/mm · HH:mm" theo giờ địa phương. */
function momentLabel(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)} · ${pad2(
    date.getHours()
  )}:${pad2(date.getMinutes())}`;
}

/* Danh sách vé của chuyến → hàng hiển thị, giữ nguyên collectedAmount thực tế. */
export function mapReconPassengers(
  passengers: TripDetailPassenger[]
): ReconPassengerRow[] {
  return passengers.map((ticket) => ({
    id: ticket.id,
    ticketCode: ticket.ticketCode,
    passengerName: ticket.passengerName,
    passengerPhone: ticket.passengerPhone ?? "",
    seatCode: ticket.seatCode,
    fareAmount: ticket.fareAmount,
    collectedAmount: ticket.collectedAmount ?? null,
    collectedAtLabel: momentLabel(ticket.collectedAt ?? null),
    collected:
      ticket.paymentCollected === true || ticket.collectedAmount != null,
    cancelled: ticket.status === "CANCELLED" || ticket.status === "EXPIRED",
    confirmed: ticket.status === "CONFIRMED",
  }));
}

/*
 * Tổng hợp theo đúng nghiệp vụ đối soát: dự kiến chỉ tính vé CONFIRMED,
 * thực thu cộng đúng collectedAmount mà tài xế đã ghi nhận.
 */
export function sumReconPassengers(
  rows: ReconPassengerRow[]
): ReconDetailTotals {
  const expectedRevenue = rows
    .filter((row) => row.confirmed)
    .reduce((sum, row) => sum + row.fareAmount, 0);
  const collectedRevenue = rows.reduce(
    (sum, row) => sum + (row.collectedAmount ?? 0),
    0
  );
  return {
    bookedTickets: rows.filter((row) => row.confirmed).length,
    collectedTickets: rows.filter((row) => row.confirmed && row.collected).length,
    expectedRevenue,
    collectedRevenue,
    difference: collectedRevenue - expectedRevenue,
  };
}