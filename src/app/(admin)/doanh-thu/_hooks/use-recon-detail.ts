"use client";

import { useMemo, useState } from "react";

import { useTrip } from "@/api/chuyen/tanstack/use-trip";
import { ApiError } from "@/api/types";

import {
  mapReconPassengers,
  sumReconPassengers,
  type ReconDetailTarget,
} from "../_utils/map-recon-detail";

/*
 * Điều khiển modal chi tiết thu tiền của một chuyến trong bảng đối soát:
 * giữ chuyến đang mở và chỉ gọi API chi tiết chuyến khi modal thực sự mở.
 */
export function useReconDetail(companyId: string) {
  const [target, setTarget] = useState<ReconDetailTarget | null>(null);

  const query = useTrip(companyId, target?.tripId ?? "");

  const passengers = useMemo(
    () => mapReconPassengers(query.data?.passengers ?? []),
    [query.data]
  );
  const totals = useMemo(() => sumReconPassengers(passengers), [passengers]);

  return {
    target,
    passengers,
    totals,
    openDetail: (row: ReconDetailTarget) => setTarget(row),
    closeDetail: () => setTarget(null),
    isLoading: target !== null && query.isLoading,
    isError: query.isError,
    errorText:
      query.error instanceof ApiError
        ? query.error.message
        : "Không tải được danh sách thu tiền của chuyến.",
    refetch: query.refetch,
  };
}