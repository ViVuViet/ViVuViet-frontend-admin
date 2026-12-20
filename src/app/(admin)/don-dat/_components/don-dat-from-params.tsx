"use client";

import { useSearchParams } from "next/navigation";

import { DonDatBoard } from "./don-dat-board";

/*
 * Đọc tham số truy vấn phía client (hỗ trợ link /don-dat?customerId=...&viewStatus=...
 * từ màn Khách hàng). Bọc trong Suspense ở page để static export hoạt động.
 */
export function DonDatBoardFromParams() {
  const searchParams = useSearchParams();
  const initialCustomerId = (searchParams.get("customerId") ?? "").trim();
  const initialViewStatus = (searchParams.get("viewStatus") ?? "").trim();

  return (
    <DonDatBoard
      initialCustomerId={initialCustomerId}
      initialViewStatus={initialViewStatus}
    />
  );
}
