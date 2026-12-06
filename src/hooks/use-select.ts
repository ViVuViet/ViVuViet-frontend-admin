"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type Ref,
} from "react";

import { usePopoverPosition } from "@/hooks/use-popover-position";

const subscribeNoop = () => () => {};

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type UseSelectOptions = {
  ref: Ref<HTMLButtonElement>;
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
};

export function useSelect({
  ref,
  id,
  value,
  onChange,
  options,
  disabled,
}: UseSelectOptions) {
  const generatedId = useId();
  const baseId = id ?? `select-${generatedId}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const position = usePopoverPosition(open, triggerRef, 200);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useImperativeHandle(
    ref,
    () => triggerRef.current as HTMLButtonElement,
    []
  );

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const openList = () => {
    if (disabled) return;
    const firstEnabled = options.findIndex((option) => !option.disabled);
    setActiveIndex(
      selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : Math.max(firstEnabled, 0)
    );
    setOpen(true);
  };

  const closeList = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const choose = (option: SelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveActive = (direction: 1 | -1) => {
    if (options.length === 0) return;
    let next = activeIndex;
    for (let step = 0; step < options.length; step += 1) {
      next = (next + direction + options.length) % options.length;
      if (!options[next]?.disabled) break;
    }
    setActiveIndex(next);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      return;
    }

    if (open && event.key === "Home") {
      event.preventDefault();
      setActiveIndex(Math.max(options.findIndex((o) => !o.disabled), 0));
      return;
    }

    if (open && event.key === "End") {
      event.preventDefault();
      for (let index = options.length - 1; index >= 0; index -= 1) {
        if (!options[index]?.disabled) {
          setActiveIndex(index);
          break;
        }
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      const option = options[activeIndex];
      if (option) choose(option);
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeList(true);
      return;
    }

    if (event.key === "Tab" && open) setOpen(false);
  };

  return {
    baseId,
    triggerRef,
    listRef,
    optionRefs,
    open,
    mounted,
    activeIndex,
    setActiveIndex,
    position,
    selected,
    openList,
    closeList,
    choose,
    handleKeyDown,
  };
}
