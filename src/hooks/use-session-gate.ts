"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { hasStoredToken, useSessionStore } from "@/global-states/session-store";
import { useSessionRefresh } from "@/hooks/use-session-refresh";
import { useAdminAccess } from "@/hooks/use-admin-access";

export function useSessionGate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useSessionStore((s) => s.hydrated);
  const user = useSessionStore((s) => s.user);
  const hydrate = useSessionStore((s) => s.hydrate);
  const clearSession = useSessionStore((s) => s.logout);
  const setUser = useSessionStore((s) => s.setUser);
  const { checking } = useSessionRefresh();

  const hasToken = Boolean(user) && hasStoredToken();
  const access = useAdminAccess(hydrated && hasToken && !checking);
  const me = access.me;

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;

    if (!user) {
      // Xoá cache phiên cũ để lần đăng nhập sau không dùng lại hồ sơ người trước.
      queryClient.clear();
      router.replace("/");
      return;
    }

    if (!hasStoredToken()) {
      clearSession();
      queryClient.clear();
      router.replace("/");
    }
  }, [hydrated, user, clearSession, queryClient, router]);

  useEffect(() => {
    // Bỏ qua khi đã đăng xuất: `me` còn cache sẽ ghi đè lại phiên vừa xóa và gây vòng lặp vô hạn.
    if (!me || !user || !hasStoredToken()) return;
    if (me.id !== user.id || me.fullName !== user.name) {
      setUser({
        id: me.id,
        name: me.fullName,
        email: me.email,
        phone: me.phone,
      });
    }
  }, [me, user, setUser]);

  return { hydrated, checking, user, access };
}
