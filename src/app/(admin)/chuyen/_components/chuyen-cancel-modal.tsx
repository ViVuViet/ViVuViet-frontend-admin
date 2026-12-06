"use client";

import { Icon } from "@/components/icons/icon";
import { Modal } from "@/components/ui/modal";
import { FormField, Select, TextArea } from "@/components/ui/form";
import type { CancelTripPayload } from "@/api/chuyen/api/types";
import { LY_DO_HUY, type ChuyenRecord } from "../_data/chuyen";
import { useChuyenCancelForm } from "../_hooks/use-chuyen-cancel-form";

type ChuyenCancelModalProps = {
  trip: ChuyenRecord | null;
  onClose: () => void;
  onConfirm: (payload: CancelTripPayload) => void;
  submitting?: boolean;
};

export function ChuyenCancelModal({
  trip,
  onClose,
  onConfirm,
  submitting = false,
}: ChuyenCancelModalProps) {
  const {
    lyDo,
    moTa,
    lyDoInvalid,
    error,
    lyDoRef,
    changeLyDo,
    changeMoTa,
    handleConfirm,
  } = useChuyenCancelForm(trip, onConfirm);

  return (
    <Modal
      open={trip !== null}
      onClose={onClose}
      size="sm"
      title={
        trip ? (
          <span className="block">
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--sky-700)]">
              Xử lý chuyến
            </span>
            <span className="block text-[18px] leading-[1.25]">
              Hủy chuyến {trip.ma}
            </span>
          </span>
        ) : (
          ""
        )
      }
      footer={
        <>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Giữ chuyến
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? "Đang hủy..." : "Xác nhận hủy chuyến"}
          </button>
        </>
      }
    >
      {trip && (
        <>
          <p className="text-[13.5px] leading-[1.65] text-[var(--slate-600)]">
            Hủy chuyến <strong className="text-[var(--ink)]">{trip.ma}</strong>.{" "}
            <strong className="text-[var(--ink)]">{trip.daDat}</strong> vé đã
            đặt sẽ chuyển sang <strong className="text-[var(--ink)]">Đã hủy</strong>{" "}
            — không phát sinh hoàn tiền; các vé này vào danh sách xử lý ở Quản
            lý đơn đặt.
          </p>

          <div
            role="note"
            className="flex gap-2.5 rounded-[var(--radius-sm)] border border-[var(--orange-100)] bg-[var(--orange-50)] p-3 text-[12.5px] leading-[1.55] text-[var(--slate-700)]"
          >
            <Icon
              name="i-alert"
              className="h-[18px] w-[18px] flex-none text-[var(--orange-600)]"
            />
            <p>
              Chỉ hủy được chuyến chưa bắt đầu. Chuyến đang thực hiện xử lý qua
              báo sự cố, không hủy trực tiếp.
            </p>
          </div>

          <FormField
            id="fLyDo"
            label="Lý do hủy"
            required
            invalid={lyDoInvalid}
          >
            <Select
              ref={lyDoRef}
              id="fLyDo"
              name="lydo"
              icon="i-alert"
              value={lyDo}
              aria-invalid={lyDoInvalid}
              invalid={lyDoInvalid}
              placeholder="— Chọn lý do —"
              onChange={changeLyDo}
              options={[
                { value: "", label: "— Chọn lý do —" },
                ...LY_DO_HUY.map((item) => ({
                  value: item.value,
                  label: item.label,
                })),
              ]}
            />
          </FormField>

          <FormField id="fMoTaHuy" label="Mô tả thêm">
            <TextArea
              id="fMoTaHuy"
              name="mota"
              rows={3}
              placeholder="Ghi rõ nguyên nhân để đối soát với khách"
              value={moTa}
              onChange={(event) => changeMoTa(event.target.value)}
            />
          </FormField>

          <p
            className={`form-status${error ? " is-error" : ""}`}
            role="status"
            aria-live="polite"
          >
            {error}
          </p>
        </>
      )}
    </Modal>
  );
}
