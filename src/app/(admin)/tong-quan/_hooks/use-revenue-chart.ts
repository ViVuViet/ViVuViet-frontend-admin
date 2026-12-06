"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { ChartPoint } from "../_data/tong-quan";

export const VIEW_W = 720;
export const VIEW_H = 260;
export const X_START = 48;
export const X_END = 704;
export const BASE_Y = 212;
export const TOP_Y = 18;
export const BAR_W = 16;
export const HIT_R = 14;

export const round1 = (v: number) => Math.round(v * 10) / 10;

export const fmtRevenue = (v: number) =>
  v.toLocaleString("vi-VN", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

type TipState = { x: number; y: number; point: ChartPoint };

export function useRevenueChart(points: ChartPoint[]) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<TipState | null>(null);

  useEffect(() => {
    if (!tip) return;
    const hide = () => setTip(null);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [tip]);

  const hasRevenue = points.some((point) => point.revenue > 0);
  const totalTrips = points.reduce((sum, point) => sum + point.trips, 0);

  const geometry = useMemo(() => {
    const n = points.length;
    if (n === 0) return null;
    const revMax = Math.max(1, hasRevenue ? Math.max(...points.map((p) => p.revenue)) : 1);
    const tripMax = Math.max(1, Math.max(...points.map((p) => p.trips)));
    const xAt = (i: number) =>
      n > 1 ? X_START + (i * (X_END - X_START)) / (n - 1) : (X_START + X_END) / 2;
    const revY = (v: number) =>
      round1(BASE_Y - (v * (BASE_Y - TOP_Y)) / revMax);
    const dots = points.map((point, i) => {
      const barH = round1((point.trips * (BASE_Y - TOP_Y)) / tripMax);
      return {
        ...point,
        x: round1(xAt(i)),
        y: revY(point.revenue),
        barTop: round1(BASE_Y - barH),
        barH,
      };
    });
    const linePath = `M${dots.map((d) => `${d.x} ${d.y}`).join("L")}`;
    const areaPath = `${linePath}L${X_END} ${BASE_Y}L${X_START} ${BASE_Y}Z`;
    return { dots, revMax, gridValues: [0, 1, 2, 3].map((k) => (revMax * k) / 3), linePath, areaPath };
  }, [points, hasRevenue]);

  const showTip = (point: ChartPoint, el: Element) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wrapBox = wrap.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = Math.max(
      76,
      Math.min(box.left - wrapBox.left + box.width / 2, wrapBox.width - 76)
    );
    setTip({ x, y: box.top - wrapBox.top, point });
  };

  return { wrapRef, tip, setTip, hasRevenue, totalTrips, geometry, showTip };
}
