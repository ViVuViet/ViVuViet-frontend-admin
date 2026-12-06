"use client";

import { useMemo, useState } from "react";

import { useDoanhThuReport } from "./use-doanh-thu-report";

export const X0 = 48;
export const X1 = 704;
export const Y_TOP = 20;
export const Y_BASE = 208;
export const SPAN_X = X1 - X0;
export const SPAN_Y = Y_BASE - Y_TOP;

export function useRevenueChart() {
  const { report, isLoading } = useDoanhThuReport();
  const [hovered, setHovered] = useState<number | null>(null);

  const days = useMemo(() => report?.days ?? [], [report]);
  const n = days.length;

  const geometry = useMemo(() => {
    if (n === 0) return null;
    const maxVnd = Math.max(...days.map((d) => d.vnd));
    const top = Math.max(1, Math.ceil(maxVnd / 1000000));
    const xAt = (i: number) =>
      n > 1 ? X0 + (i * SPAN_X) / (n - 1) : (X0 + X1) / 2;
    const yAt = (vnd: number) => Y_BASE - (vnd / 1000000 / top) * SPAN_Y;
    const points = days.map((d, i) => ({ x: xAt(i), y: yAt(d.vnd) }));
    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
      .join(" ");
    const areaPath =
      n > 1
        ? `${linePath} L${points[n - 1].x},${Y_BASE} L${points[0].x},${Y_BASE} Z`
        : null;
    const step = Math.max(1, Math.round(n / 10));
    const labelIdx: number[] = [];
    for (let i = 0; i < n; i += 1) {
      if (i % step === 0) labelIdx.push(i);
    }
    if (labelIdx[labelIdx.length - 1] !== n - 1) labelIdx.push(n - 1);
    return { top, points, linePath, areaPath, labelIdx };
  }, [days, n]);

  const hoveredPoint =
    hovered !== null && geometry && days[hovered]
      ? {
          x: geometry.points[hovered].x,
          y: geometry.points[hovered].y,
          day: days[hovered],
        }
      : null;

  return {
    report,
    isLoading,
    days,
    n,
    geometry,
    hovered,
    setHovered,
    hoveredPoint,
  };
}
