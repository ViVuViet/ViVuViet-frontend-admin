"use client";

import { Icon } from "@/components/icons/icon";
import { Modal } from "@/components/ui/modal";

import { formatVND } from "../_data/doanh-thu";
import type {
  ReconDetailTarget,
  ReconDetailTotals,
  ReconPassengerRow,
} from "../_utils/map-recon-detail";

const SUMMARY_GRID_CLASS =
  "grid grid-cols-4 gap-2.5 max-[640px]:grid-cols-2";

const SUMMARY_ITEM_CLASS =
  "grid gap-0.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg)] px-3 py-2.5";

const SUMMARY_LABEL_CLASS =
  "text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--slate-500)]";

const SUMMARY_VALUE_CLASS =
  "text-[15px] font-bold text-[var(--ink)] [font-variant-numeric:tabular-nums]";

const PASSENGER_ITEM_CLASS =
  "flex items-start justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-3.5 py-3";

const PASSENGER_META_CLASS =
  "mt-0.5 block text-[12px] leading-[1.45] text-[var(--slate-500)]";

const AMOUNT_COLLECTED_CLASS =
  "block text-[15px] font-extrabold text-[var(--green-700)] [font-variant-numeric:tabular-nums]";

const AMOUNT_PENDING_CLASS =
  "block text-[15px] font-extrabold text-[var(--slate-400)]";

const NO_PASSENGER_CLASS =
  "rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-3.5 py-4 text-center text-[13px] font-medium text-[var(--slate-500)]";

function statusBadge(row: ReconPassengerRow) {
  if (row.cancelled) {
    return { label: "Đã hủy", className: "badge badge--red" };
  }
  if (row.collected) {
    return { label: "Đã thu", className: "badge badge--green" };
  }
  return { label: "Chưa thu", className: "badge badge--slate" };
}

function differenceTone(value: number): string {
  if (value === 0) return "text-[var(--green-700)]";
  return value > 0 ? "text-[var(--green-700)]" : "text-[var(--red-600)]";
}

type ReconDetailModalProps = {
  target: ReconDetailTarget;
  passengers: ReconPassengerRow[];
  totals: ReconDetailTotals;
  isLoading: boolean;
  isError: boolean;
  errorText: string;
  onClose: () => void;
  onRetry: () => void;
};

export function ReconDetailModal({
  target,
  passengers,
  totals,
  isLoading,
  isError,
  errorText,
  onClose,
  onRetry,
}: ReconDetailModalProps) {
  const differenceLabel =
    totals.difference === 0
      ? "Khớp"
      : `${totals.difference > 0 ? "+" : "−"}${formatVND(
          Math.abs(totals.difference)
        )}`;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={
        <div className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[19px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              {target.tripCode}
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--sky-800)]">
              Thu tiền theo khách
            </span>
          </span>
          <span className="mt-0.5 block text-[12.5px] font-medium text-[var(--slate-500)] [font-family:var(--font-body)]">
            {target.routeName} · {target.departureLabel}
          </span>
        </div>
      }
      footer={
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Đóng
        </button>
      }
    >
      <ul className={SUMMARY_GRID_CLASS}>
        <li className={SUMMARY_ITEM_CLASS}>
          <span className={SUMMARY_LABEL_CLASS}>Vé đã đặt</span>
          <strong className={SUMMARY_VALUE_CLASS}>
            {totals.bookedTickets}
          </strong>
        </li>
        <li className={SUMMARY_ITEM_CLASS}>
          <span className={SUMMARY_LABEL_CLASS}>Đã thu</span>
          <strong className={SUMMARY_VALUE_CLASS}>
            {totals.collectedTickets}/{totals.bookedTickets} vé
          </strong>
        </li>
        <li className={SUMMARY_ITEM_CLASS}>
          <span className={SUMMARY_LABEL_CLASS}>Dự kiến</span>
          <strong className={SUMMARY_VALUE_CLASS}>
            {formatVND(totals.expectedRevenue)}
          </strong>
        </li>
        <li className={SUMMARY_ITEM_CLASS}>
          <span className={SUMMARY_LABEL_CLASS}>Tài xế đã thu</span>
          <strong className={`${SUMMARY_VALUE_CLASS} text-[var(--green-700)]`}>
            {formatVND(totals.collectedRevenue)}
          </strong>
        </li>
      </ul>

      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] px-3.5 py-2.5 text-[12.5px] ${
          totals.difference === 0
            ? "bg-[var(--green-50)]"
            : "bg-[var(--orange-50)]"
        }`}
      >
        <span className="font-semibold text-[var(--slate-600)]">
          Chênh lệch thực thu so với dự kiến
        </span>
        <strong className={`font-bold ${differenceTone(totals.difference)}`}>
          {differenceLabel}
        </strong>
      </div>

      <section className="grid gap-2.5" aria-label="Tiền từng khách đã đóng">
        <div>
          <h3 className="[font-family:var(--font-heading)] text-[15.5px] font-bold tracking-[-0.01em] text-[var(--ink)]">
            Tiền từng khách đã đóng
          </h3>
          <p className="mt-0.5 text-[11.5px] leading-[1.5] text-[var(--slate-500)]">
            Số tiền là thực thu tài xế đã ghi nhận, không phải giá vé.
          </p>
        </div>

        {isLoading ? (
          <div className="state-loading">Đang tải danh sách thu tiền...</div>
        ) : isError ? (
          <div className="grid justify-items-center gap-1 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-3.5 py-4 text-center">
            <Icon
              name="i-alert"
              className="h-[26px] w-[26px] text-[var(--red-600)]"
            />
            <strong className="text-[13.5px] text-[var(--ink)]">
              Không tải được danh sách thu tiền
            </strong>
            <span className="text-[12px] text-[var(--slate-500)]">
              {errorText}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm mt-1"
              onClick={onRetry}
            >
              <Icon name="i-refresh" />
              Thử lại
            </button>
          </div>
        ) : passengers.length === 0 ? (
          <p className={NO_PASSENGER_CLASS}>
            Chuyến này chưa có vé nào để đối soát.
          </p>
        ) : (
          <ul
            className="grid gap-2"
            aria-label="Danh sách thu tiền từng khách"
          >
            {passengers.map((row) => {
              const badge = statusBadge(row);
              return (
                <li key={row.id} className={PASSENGER_ITEM_CLASS}>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-[13.5px] font-semibold leading-[1.35] text-[var(--ink)]">
                      {row.passengerName || "Chưa có tên"}
                    </strong>
                    <span className={PASSENGER_META_CLASS}>
                      <span className="font-bold text-[var(--sky-800)]">
                        {row.ticketCode}
                      </span>{" "}
                      · Ghế {row.seatCode || "—"}
                      {row.passengerPhone ? ` · SĐT ${row.passengerPhone}` : ""}
                    </span>
                  </div>

                  <div className="flex flex-none flex-col items-end gap-1 text-right">
                    <strong
                      className={
                        row.collectedAmount !== null
                          ? AMOUNT_COLLECTED_CLASS
                          : AMOUNT_PENDING_CLASS
                      }
                    >
                      {row.collectedAmount !== null
                        ? formatVND(row.collectedAmount)
                        : "Chưa thu"}
                    </strong>
                    <span className="text-[11.5px] text-[var(--slate-500)]">
                      Giá vé {formatVND(row.fareAmount)}
                    </span>
                    {row.collectedAtLabel ? (
                      <span className="text-[11px] text-[var(--slate-500)]">
                        Thu lúc {row.collectedAtLabel}
                      </span>
                    ) : null}
                    <span className={badge.className}>{badge.label}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Modal>
  );
}