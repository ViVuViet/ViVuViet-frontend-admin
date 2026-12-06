"use client";

import { useRef, useState } from "react";
import type { ChuyenRecord } from "../_data/chuyen";

type ChuyenSucoKetQuaValues = { bienPhapThuc: string; ketQua: string };

export function useChuyenSucoKetQuaForm(
  trip: ChuyenRecord | null,
  onConfirm: (tripId: string, data: ChuyenSucoKetQuaValues) => void
) {
  const [bienPhapThuc, setBienPhapThuc] = useState("");
  const [ketQua, setKetQua] = useState("");
  const [invalid, setInvalid] = useState({ bienPhapThuc: false, ketQua: false });
  const [error, setError] = useState<string | null>(null);
  const bienPhapRef = useRef<HTMLButtonElement>(null);
  const ketQuaRef = useRef<HTMLTextAreaElement>(null);

  const changeBienPhap = (value: string) => {
    setBienPhapThuc(value);
    setInvalid((prev) => ({ ...prev, bienPhapThuc: false }));
    setError(null);
  };

  const changeKetQua = (value: string) => {
    setKetQua(value);
    setInvalid((prev) => ({ ...prev, ketQua: false }));
    setError(null);
  };

  const handleConfirm = () => {
    if (!trip) return;
    if (!bienPhapThuc || !ketQua.trim()) {
      setInvalid({ bienPhapThuc: !bienPhapThuc, ketQua: !ketQua.trim() });
      setError("Chọn biện pháp thực tế và ghi kết quả xử lý.");
      (bienPhapThuc ? ketQuaRef : bienPhapRef).current?.focus();
      return;
    }
    onConfirm(trip.id, { bienPhapThuc, ketQua: ketQua.trim() });
  };

  return {
    bienPhapThuc,
    ketQua,
    invalid,
    error,
    bienPhapRef,
    ketQuaRef,
    changeBienPhap,
    changeKetQua,
    handleConfirm,
  };
}
