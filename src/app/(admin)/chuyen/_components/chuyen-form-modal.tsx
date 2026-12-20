"use client";

import { Modal } from "@/components/ui/modal";
import {
  coTheCongBo,
  coTheSua,
  type ChuyenFormTarget,
  type ChuyenRecord,
  type ChuyenTuyenOption,
  type TaiXeOption,
  type XeOption,
} from "../_data/chuyen";
import type { ChuyenFormValues } from "../_hooks/use-chuyen-form";
import { toFormState } from "../_utils/chuyen-form";
import { ChuyenFormBody } from "./chuyen-form-body";

type ChuyenFormModalProps = {
  target: ChuyenFormTarget | null;
  trips: ChuyenRecord[];
  tuyenOptions: ChuyenTuyenOption[];
  routeDurations: Record<string, number>;
  xeOptions: XeOption[];
  taixeOptions: TaiXeOption[];
  /* Đang gọi API tạo/sửa → chặn gửi trùng ở form. */
  saving?: boolean;
  onClose: () => void;
  onSave: (
    target: ChuyenFormTarget,
    values: ChuyenFormValues,
    publish: boolean
  ) => void;
};

export function ChuyenFormModal({
  target,
  trips,
  tuyenOptions,
  routeDurations,
  xeOptions,
  taixeOptions,
  saving = false,
  onClose,
  onSave,
}: ChuyenFormModalProps) {
  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      size="lg"
      title={
        <span className="block">
          {target?.mode === "edit"
            ? coTheSua(target.trip)
              ? `Sửa chuyến ${target.trip.ma}`
              : `Đổi xe và tài xế · ${target.trip.ma}`
            : "Tạo chuyến"}
          <span className="mt-1 block text-[12.5px] font-medium leading-snug tracking-normal text-[var(--slate-500)]">
            Hệ thống kiểm tra trùng lịch xe/tài xế và sức chứa khi lưu.
          </span>
        </span>
      }
    >
      {target && (
        <ChuyenFormBody
          key={target.mode === "edit" ? `edit:${target.trip.id}` : "create"}
          initial={toFormState(target)}
          editingId={target.mode === "edit" ? target.trip.id : null}
          /* Chuyến đã công bố không sửa được lịch chuyến — chỉ đổi xe/tài xế. */
          scheduleLocked={target.mode === "edit" && !coTheSua(target.trip)}
          canPublish={target.mode === "create" || coTheCongBo(target.trip)}
          trips={trips}
          tuyenOptions={tuyenOptions}
          routeDurations={routeDurations}
          xeOptions={xeOptions}
          taixeOptions={taixeOptions}
          saving={saving}
          onClose={onClose}
          onSave={(values, publish) => onSave(target, values, publish)}
        />
      )}
    </Modal>
  );
}
