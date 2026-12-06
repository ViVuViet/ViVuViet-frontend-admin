"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { useSessionStore } from "@/global-states/session-store";
import { useAdminLogout } from "@/hooks/use-admin-logout";

export function useAdminShell() {
  const pathname = usePathname();
  const user = useSessionStore((s) => s.user);
  const { logout: handleLogout, isPending: loggingOut } = useAdminLogout();
  const [sideOpen, setSideOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSideOpen(false);
    };
    const media = window.matchMedia("(max-width: 1024px)");
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setSideOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  const userName = user?.name?.trim() || "Quản trị viên";
  const initial = (user?.name ?? "").trim().charAt(0).toUpperCase() || "A";

  /** Điều hướng trong sidebar (mobile) xong phải đóng drawer để thấy trang mới. */
  const closeSide = () => setSideOpen(false);

  return {
    pathname,
    sideOpen,
    setSideOpen,
    closeSide,
    userName,
    initial,
    handleLogout,
    loggingOut,
  };
}
