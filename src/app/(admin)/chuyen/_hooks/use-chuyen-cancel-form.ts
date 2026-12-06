"use client";

import { useRef, useState } from "react";
import type { CancelTripPayload } from "@/api/chuyen/api/types";
import { LY_DO_HUY, type ChuyenRecord } from "../_data/chuyen";

export function useChuyenCancelForm(
  trip: ChuyenRecord | null,
  onConfirm: (payload: CancelTripPayload) => void
) {
  const [lyDo, setLyDo] = useState("");
  const [moTa, setMoTa] = useState("");
  const [lyDoInvalid, setLyDoInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lyDoRef = useRef<HTMLButtonElement>(null);

  const changeLyDo = (value: string) => {
    setLyDo(value);
    if (lyDoInvalid) {
      setLyDoInvalid(false);
      setError(null);
    }
  };

  const changeMoTa = (value: string) => setMoTa(value);

  const handleConfirm = () => {
    if (!trip) return;
    if (!lyDo) {
      setLyDoInvalid(true);
      setError("Chọn lý do hủy trước khi xác nhận.");
      lyDoRef.current?.focus();
      return;
    }
    onConfirm({
      reason: LY_DO_HUY.find((item) => item.value === lyDo)?.label ?? lyDo,
      description: moTa.trim() || undefined,
    });
  };

  return {
    lyDo,
    moTa,
    lyDoInvalid,
    error,
    lyDoRef,
    changeLyDo,
    changeMoTa,
    handleConfirm,
  };
}
