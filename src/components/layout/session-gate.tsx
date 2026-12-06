"use client";

import { type ReactNode } from "react";
import { useSessionGate } from "@/hooks/use-session-gate";
import { AccessDenied } from "./access-denied";

function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)]">
      <p className="text-sm font-semibold text-[var(--slate-500)]">
        Đang tải phiên đăng nhập...
      </p>
    </div>
  );
}

export function SessionGate({ children }: { children: ReactNode }) {
  const { hydrated, checking, user, access } = useSessionGate();

  if (!hydrated || checking) return <LoadingScreen />;

  if (!user) return null;

  if (access.status === "loading") return <LoadingScreen />;

  if (access.status === "denied" && access.denial) {
    return (
      <AccessDenied
        title="Không có quyền truy cập"
        description={access.denial.message}
      />
    );
  }

  if (access.status === "error") {
    return (
      <AccessDenied
        title="Không kiểm tra được quyền truy cập"
        description="Không tải được thông tin phiên đăng nhập. Vui lòng kiểm tra kết nối và thử lại."
        onRetry={() => void access.retry()}
      />
    );
  }

  return <>{children}</>;
}
