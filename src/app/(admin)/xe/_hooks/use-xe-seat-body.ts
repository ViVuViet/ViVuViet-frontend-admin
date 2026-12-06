"use client";

import { useState } from "react";

import type { XeSeatTarget } from "../_data/seats";
import { useXeSeatForm } from "./use-xe-seat-form";

function clampDim(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

type UseXeSeatBodyOptions = {
  companyId: string;
  target: XeSeatTarget;
  onSaved: (message: string) => void;
};

export function useXeSeatBody({
  companyId,
  target,
  onSaved,
}: UseXeSeatBodyOptions) {
  const form = useXeSeatForm({
    companyId,
    vehicleId: target.vehicleId,
    onSaved,
  });
  const { state, patchState } = form;

  /*
   * Chuỗi đang gõ của hai ô số hàng/cột, tách khỏi state để có thể xóa trắng
   * hoặc gõ dở dang mà không bị kẹp về max ngay mỗi ký tự. Đồng bộ lại chuỗi
   * khi state đổi từ bên ngoài (nạp sơ đồ hiện tại) theo mẫu "adjust state
   * during render" thay vì useEffect.
   */
  const [rowsDraft, setRowsDraft] = useState(() => String(state.rows));
  const [colsDraft, setColsDraft] = useState(() => String(state.cols));
  const [syncedDims, setSyncedDims] = useState({
    rows: state.rows,
    cols: state.cols,
  });

  if (state.rows !== syncedDims.rows || state.cols !== syncedDims.cols) {
    setSyncedDims({ rows: state.rows, cols: state.cols });
    setRowsDraft(String(state.rows));
    setColsDraft(String(state.cols));
  }

  /* Khi gõ: chỉ áp vào state nếu giá trị đang nằm trong giới hạn (cập nhật lưới live). */
  const onDimChange = (
    field: "rows" | "cols",
    raw: string,
    setDraft: (value: string) => void,
    min: number,
    max: number
  ) => {
    setDraft(raw);
    const parsed = Number(raw);
    if (raw === "" || !Number.isFinite(parsed)) return;
    if (parsed < min || parsed > max) return;
    patchState({ [field]: Math.round(parsed) });
  };

  /* Khi rời ô: chuẩn hóa (kẹp về min/max), rỗng thì giữ giá trị hiện tại. */
  const onDimBlur = (
    field: "rows" | "cols",
    raw: string,
    setDraft: (value: string) => void,
    min: number,
    max: number
  ) => {
    const parsed = Number(raw);
    const value =
      raw !== "" && Number.isFinite(parsed)
        ? clampDim(Math.round(parsed), min, max)
        : state[field];
    setDraft(String(value));
    patchState({ [field]: value });
  };

  return {
    ...form,
    rowsDraft,
    colsDraft,
    setRowsDraft,
    setColsDraft,
    onDimChange,
    onDimBlur,
  };
}
