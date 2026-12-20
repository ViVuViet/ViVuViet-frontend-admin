import type { Metadata } from "next";
import { Suspense } from "react";
import { DonDatBoardFromParams } from "./_components/don-dat-from-params";
import "./_components/don-dat.css";

export const metadata: Metadata = {
  title: "Quản lý đơn đặt — Vi Vu Việt",
};

export default function DonDatPage() {
  return (
    <Suspense>
      <DonDatBoardFromParams />
    </Suspense>
  );
}
