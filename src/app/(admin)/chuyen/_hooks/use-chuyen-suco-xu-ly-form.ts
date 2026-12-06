"use client";

import { useRef, useState } from "react";
import type { ChuyenRecord } from "../_data/chuyen";

type ChuyenSucoXuLyValues = {
  assignedToUserId: string;
  bienPhap: string;
  ghiChu?: string;
};

export function useChuyenSucoXuLyForm(
  trip: ChuyenRecord | null,
  onConfirm: (tripId: string, data: ChuyenSucoXuLyValues) => void
) {
  const [nguoi, setNguoi] = useState("");
  const [bienPhap, setBienPhap] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [invalid, setInvalid] = useState({ nguoi: false, bienPhap: false });
  const [error, setError] = useState<string | null>(null);
  const nguoiRef = useRef<HTMLButtonElement>(null);
  const bienPhapRef = useRef<HTMLButtonElement>(null);

  const changeNguoi = (value: string) => {
    setNguoi(value);
    setInvalid((prev) => ({ ...prev, nguoi: false }));
    setError(null);
  };

  const changeBienPhap = (value: string) => {
    setBienPhap(value);
    setInvalid((prev) => ({ ...prev, bienPhap: false }));
    setError(null);
  };

  const changeGhiChu = (value: string) => setGhiChu(value);

  const handleConfirm = () => {
    if (!trip) return;
    if (!nguoi || !bienPhap) {
      setInvalid({ nguoi: !nguoi, bienPhap: !bienPhap });
      setError("Chọn người xử lý và biện pháp dự kiến.");
      (nguoi ? bienPhapRef : nguoiRef).current?.focus();
      return;
    }
    onConfirm(trip.id, {
      assignedToUserId: nguoi,
      bienPhap,
      ghiChu: ghiChu.trim() || undefined,
    });
  };

  return {
    nguoi,
    bienPhap,
    ghiChu,
    invalid,
    error,
    nguoiRef,
    bienPhapRef,
    changeNguoi,
    changeBienPhap,
    changeGhiChu,
    handleConfirm,
  };
}
