import {
  LICH_DAY_FROM,
  LICH_DAY_TO,
  gioSangPhut,
  homNayISO,
  phutSangGio,
  tyLeLapGhe,
  type ChuyenFormTarget,
  type ChuyenRecord,
} from "../_data/chuyen";
import type { ChuyenFormFields } from "../_hooks/use-chuyen-form";

export type BusyInterval = [number, number];

export const pct = (phut: number) =>
  Math.max(
    0,
    Math.min(
      100,
      ((phut - LICH_DAY_FROM) / (LICH_DAY_TO - LICH_DAY_FROM)) * 100
    )
  );

export const overlaps = (
  interval: BusyInterval,
  start: number | null,
  end: number | null
) => start !== null && end !== null && interval[0] < end && interval[1] > start;

export function buildBusyMap(
  trips: ChuyenRecord[],
  ngayISO: string,
  excludeId: string | null,
  field: "xe" | "tx"
) {
  const map = new Map<string, BusyInterval[]>();
  trips.forEach((trip) => {
    if (trip.ngayISO !== ngayISO || trip.id === excludeId) return;
    const key = field === "xe" ? trip.xeId : trip.taixeId;
    if (!key) return;
    const start = gioSangPhut(trip.gio);
    const end = start + (trip.thoiLuong || 90);
    map.set(key, [...(map.get(key) ?? []), [start, end]]);
  });
  return map;
}

export const busyCua = (map: Map<string, BusyInterval[]>, key: string) =>
  (key && map.get(key)) || [];

export const busyLabel = (busy: BusyInterval[]) =>
  busy.length
    ? `Bận ${busy
        .map((it) => `${phutSangGio(it[0])}–${phutSangGio(it[1])}`)
        .join(", ")}`
    : "Rảnh cả ngày";

/* Suy ra giá trị khởi tạo của form từ target (tạo mới hoặc sửa chuyến). */
export function toFormState(target: ChuyenFormTarget): ChuyenFormFields {
  if (target.mode === "edit") {
    const trip = target.trip;
    return {
      tuyen: trip.tuyenId,
      ngay: trip.ngayISO,
      gio: trip.gio,
      xe: trip.xeId ?? "",
      taixe: trip.taixeId ?? "",
    };
  }
  const prefill = target.prefill ?? {};
  return {
    tuyen: "",
    ngay: prefill.ngayISO ?? homNayISO(),
    gio: prefill.gio ?? "",
    xe: prefill.xe ?? "",
    taixe: prefill.taixe ?? "",
  };
}

/* Biến thể CSS của thanh lấp ghế theo trạng thái và tỉ lệ lấp. */
export function seatBarVariant(trip: ChuyenRecord): string {
  if (trip.trangThai === "da-huy") return "seat-bar-fill--muted";
  const tyLe = tyLeLapGhe(trip);
  if (tyLe >= 100) return "seat-bar-fill--full";
  if (tyLe >= 70) return "seat-bar-fill--warn";
  return "";
}
