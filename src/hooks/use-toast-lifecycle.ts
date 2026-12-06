"use client";

import { useEffect, useRef } from "react";

import type { ToastData } from "@/components/ui/toast";

/* Tự đóng toast sau DURATION_MS, luôn gọi callback mới nhất. */
const DURATION_MS = 3200;

export function useToastLifecycle(
  toast: ToastData | null,
  onDone: () => void
) {
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => onDoneRef.current(), DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);
}
