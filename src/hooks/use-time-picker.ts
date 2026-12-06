"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type Ref,
} from "react";

import { usePopoverPosition } from "@/hooks/use-popover-position";

const subscribeNoop = () => () => {};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export const HOURS = Array.from({ length: 24 }, (_, index) => pad(index));
const MINUTES = Array.from({ length: 12 }, (_, index) => pad(index * 5));

type UseTimePickerOptions = {
  ref: Ref<HTMLButtonElement>;
  id?: string;
  value: string;
};

export function useTimePicker({ ref, id, value }: UseTimePickerOptions) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hourRef = useRef<HTMLButtonElement>(null);
  const minuteRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const position = usePopoverPosition(open, triggerRef, 230);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const panelId = id ? `${id}-panel` : undefined;

  const [hour = "", minute = ""] = value ? value.split(":") : [];
  const minuteOptions =
    minute && !MINUTES.includes(minute)
      ? [...MINUTES, minute].sort()
      : MINUTES;

  useImperativeHandle(
    ref,
    () => triggerRef.current as HTMLButtonElement,
    []
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    hourRef.current?.scrollIntoView({ block: "nearest" });
    minuteRef.current?.scrollIntoView({ block: "nearest" });
  }, [open, hour, minute]);

  return {
    triggerRef,
    panelRef,
    hourRef,
    minuteRef,
    open,
    setOpen,
    mounted,
    position,
    panelId,
    hour,
    minute,
    minuteOptions,
  };
}
